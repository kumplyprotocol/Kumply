// SPDX-License-Identifier: Apache-2.0
pragma solidity ^0.8.28;

import {AccessControl} from "@openzeppelin/contracts/access/AccessControl.sol";
import {Pausable} from "@openzeppelin/contracts/utils/Pausable.sol";
import {EIP712} from "@openzeppelin/contracts/utils/cryptography/EIP712.sol";
import {SignatureChecker} from "@openzeppelin/contracts/utils/cryptography/SignatureChecker.sol";

import {AttestationStore} from "./AttestationStore.sol";

/// @title IdentityLinkRegistry — links additional wallet addresses to an already-verified identity
/// @notice Lets a user who already holds a valid AttestationStore attestation on one address
///         authorize a second address to be recognized as the same identity, so the backend can
///         mirror the existing tier onto the new address via AttestationStore.issueAttestation
///         without repeating KYC/KYB document verification. Both the already-verified address and
///         the new address must sign the same EIP-712 request — mutual consent, not a unilateral
///         claim — so nobody can link an address they don't control to someone else's identity.
/// @dev    Deliberately standalone: never calls a mutating function on AttestationStore. Issuance
///         to the new address happens as a second, separately submitted `issueAttestation` call
///         from the backend's existing VERIFIER_ROLE key on AttestationStore, keeping this
///         contract's blast radius off the live, verified AttestationStore entirely.
///         `attestationStore` is immutable — mirrors KumplyValidatorSetManager's accepted
///         redeploy-on-supersede tradeoff (see that contract's 17-Aug-2026 redeploy history).
///         Uses OpenZeppelin's SignatureChecker (not raw ECDSA.recover) so a Safe/multisig KYB
///         wallet can sign via ERC-1271 — a realistic case for this Tier-4 audience.
/// @author KUMPLY Team
contract IdentityLinkRegistry is AccessControl, Pausable, EIP712 {
    // ──────────────────────────────────────────────────────────────────
    //  Roles
    // ──────────────────────────────────────────────────────────────────

    /// @notice Role identifier for the backend key authorized to submit link/revoke operations
    bytes32 public constant VERIFIER_ROLE = keccak256("VERIFIER_ROLE");

    // ──────────────────────────────────────────────────────────────────
    //  EIP-712 typed data
    // ──────────────────────────────────────────────────────────────────

    /// @dev keccak256("LinkRequest(address oldAddress,address newAddress,uint256 oldNonce,uint256 newNonce,uint256 deadline)")
    bytes32 public constant LINK_REQUEST_TYPEHASH = keccak256(
        "LinkRequest(address oldAddress,address newAddress,uint256 oldNonce,uint256 newNonce,uint256 deadline)"
    );

    // ──────────────────────────────────────────────────────────────────
    //  Custom Errors
    // ──────────────────────────────────────────────────────────────────

    /// @notice Thrown when the link request's deadline has passed
    error RequestExpired();
    /// @notice Thrown when oldAddress and newAddress are the same
    error SelfLink();
    /// @notice Thrown when either address is the zero address
    error ZeroAddress();
    /// @notice Thrown when newAddress is already part of a link group (as root or member)
    error AlreadyLinked(address addr);
    /// @notice Thrown when newAddress already holds its own independent AttestationStore attestation
    error AddressAlreadyAttested(address addr);
    /// @notice Thrown when oldAddress does not currently hold a valid AttestationStore attestation
    error OldAddressNotVerified(address addr);
    /// @notice Thrown when a provided nonce does not match the address's current nonce
    error InvalidNonce(address signer, uint256 expected, uint256 provided);
    /// @notice Thrown when a signature does not recover to the expected signer (EOA or ERC-1271)
    error InvalidSignature(address expectedSigner);
    /// @notice Thrown when revokeLink is called on a root address that still has active members
    error CannotRevokeRootWithActiveMembers(address root, uint256 groupSize);
    /// @notice Thrown when revokeLink is called on an address that isn't part of any link group
    error NotLinked(address addr);

    // ──────────────────────────────────────────────────────────────────
    //  State
    // ──────────────────────────────────────────────────────────────────

    /// @notice Reference to the AttestationStore this registry reads attestation status from
    AttestationStore public immutable attestationStore;

    /// @notice Maps any linked address to its group's canonical root address. A root maps to
    ///         itself once it has at least one linked member; an address with no entry here and
    ///         no group of its own has never participated in a link.
    mapping(address => address) public canonical;

    /// @notice Active linked-member count for a root address (root's own count, not global)
    mapping(address => uint256) public groupSize;

    /// @notice Per-address replay-protection nonce, incremented on every successful link this
    ///         address participates in (as oldAddress or newAddress), or via bumpNonce()
    mapping(address => uint256) public nonces;

    /// @dev Active members of each root's group (the root itself is not listed). Kept in sync
    ///      with groupSize by linkAddress and revokeLink; read through membersOf().
    mapping(address => address[]) private _members;

    /// @dev 1-based position of a member inside _members[root]; 0 when not a member.
    mapping(address => uint256) private _memberPos;

    // ──────────────────────────────────────────────────────────────────
    //  Events
    // ──────────────────────────────────────────────────────────────────

    /// @notice Emitted when newAddress is linked under oldAddress's (resolved) canonical root
    event LinkCreated(address indexed oldAddress, address indexed newAddress, address indexed canonicalRoot);

    /// @notice Emitted when a linked address is removed from its group
    event LinkRevoked(address indexed addr, address indexed canonicalRoot);

    /// @notice Emitted when an address invalidates its own outstanding signed requests
    event NonceBumped(address indexed addr, uint256 newNonce);

    /// @notice Emitted when a verifier is added
    event VerifierAdded(address indexed verifier);

    /// @notice Emitted when a verifier is removed
    event VerifierRemoved(address indexed verifier);

    /// @notice Emitted when the contract is paused
    event ContractPaused(address indexed admin);

    /// @notice Emitted when the contract is unpaused
    event ContractUnpaused(address indexed admin);

    // ──────────────────────────────────────────────────────────────────
    //  Constructor
    // ──────────────────────────────────────────────────────────────────

    /// @param _admin Initial holder of DEFAULT_ADMIN_ROLE
    /// @param _store Deployed AttestationStore this registry checks attestation status against
    constructor(address _admin, address _store) EIP712("KumplyIdentityLinkRegistry", "1") {
        _grantRole(DEFAULT_ADMIN_ROLE, _admin);
        attestationStore = AttestationStore(payable(_store));
    }

    // ──────────────────────────────────────────────────────────────────
    //  Verifier Management
    // ──────────────────────────────────────────────────────────────────

    /// @notice Grants the VERIFIER_ROLE to a new address
    /// @param _verifier The address to authorize as a verifier
    function addVerifier(address _verifier) external onlyRole(DEFAULT_ADMIN_ROLE) {
        _grantRole(VERIFIER_ROLE, _verifier);
        emit VerifierAdded(_verifier);
    }

    /// @notice Revokes the VERIFIER_ROLE from an address
    /// @param _verifier The address to deauthorize
    function removeVerifier(address _verifier) external onlyRole(DEFAULT_ADMIN_ROLE) {
        _revokeRole(VERIFIER_ROLE, _verifier);
        emit VerifierRemoved(_verifier);
    }

    /// @notice Pauses new link creation — emergency circuit breaker
    /// @dev revokeLink and all views remain available while paused
    function pause() external onlyRole(DEFAULT_ADMIN_ROLE) {
        _pause();
        emit ContractPaused(msg.sender);
    }

    /// @notice Unpauses link creation
    function unpause() external onlyRole(DEFAULT_ADMIN_ROLE) {
        _unpause();
        emit ContractUnpaused(msg.sender);
    }

    // ──────────────────────────────────────────────────────────────────
    //  Linking
    // ──────────────────────────────────────────────────────────────────

    /// @notice Links newAddress to oldAddress's verified identity. Both addresses must sign the
    ///         same LinkRequest — proving mutual consent — before the backend (VERIFIER_ROLE)
    ///         submits this call. Does not itself touch AttestationStore; the caller is expected
    ///         to separately call AttestationStore.issueAttestation(newAddress, ...) afterward,
    ///         mirroring oldAddress's current tier/expiry.
    /// @param oldAddress Address that already holds a valid AttestationStore attestation
    /// @param newAddress Address to link under oldAddress's identity
    /// @param oldNonce   Expected current nonces[oldAddress]
    /// @param newNonce   Expected current nonces[newAddress]
    /// @param deadline   UNIX timestamp after which this request can no longer be submitted
    /// @param oldSig     oldAddress's EIP-712 signature (EOA or ERC-1271) over this request
    /// @param newSig     newAddress's EIP-712 signature (EOA or ERC-1271) over this request
    /// @return canonicalRoot The resolved canonical root address newAddress is now linked under
    function linkAddress(
        address oldAddress,
        address newAddress,
        uint256 oldNonce,
        uint256 newNonce,
        uint256 deadline,
        bytes calldata oldSig,
        bytes calldata newSig
    ) external onlyRole(VERIFIER_ROLE) whenNotPaused returns (address canonicalRoot) {
        _validateLinkRequest(oldAddress, newAddress, oldNonce, newNonce, deadline);
        _verifyEligibility(oldAddress, newAddress);
        _verifySignatures(oldAddress, newAddress, oldNonce, newNonce, deadline, oldSig, newSig);

        canonicalRoot = canonical[oldAddress] == address(0) ? oldAddress : canonical[oldAddress];

        canonical[canonicalRoot] = canonicalRoot;
        canonical[newAddress] = canonicalRoot;
        groupSize[canonicalRoot] += 1;
        _members[canonicalRoot].push(newAddress);
        _memberPos[newAddress] = _members[canonicalRoot].length;

        nonces[oldAddress] += 1;
        nonces[newAddress] += 1;

        emit LinkCreated(oldAddress, newAddress, canonicalRoot);
    }

    /// @dev Cheap, storage-only checks — deadline, addresses, replay state. Reverts internally.
    function _validateLinkRequest(
        address oldAddress,
        address newAddress,
        uint256 oldNonce,
        uint256 newNonce,
        uint256 deadline
    ) internal view {
        if (block.timestamp > deadline) revert RequestExpired();
        if (oldAddress == address(0) || newAddress == address(0)) revert ZeroAddress();
        if (oldAddress == newAddress) revert SelfLink();
        if (canonical[newAddress] != address(0)) revert AlreadyLinked(newAddress);
        if (nonces[oldAddress] != oldNonce) revert InvalidNonce(oldAddress, nonces[oldAddress], oldNonce);
        if (nonces[newAddress] != newNonce) revert InvalidNonce(newAddress, nonces[newAddress], newNonce);
    }

    /// @dev Cross-contract AttestationStore reads — newAddress must be unattested, oldAddress must be verified.
    function _verifyEligibility(address oldAddress, address newAddress) internal view {
        (bool newHasAttestation, , , ) = attestationStore.verify(newAddress);
        if (newHasAttestation) revert AddressAlreadyAttested(newAddress);

        (bool oldVerified, , , ) = attestationStore.verify(oldAddress);
        if (!oldVerified) revert OldAddressNotVerified(oldAddress);
    }

    /// @dev Most expensive checks last — EOA or ERC-1271 signature verification for both parties.
    function _verifySignatures(
        address oldAddress,
        address newAddress,
        uint256 oldNonce,
        uint256 newNonce,
        uint256 deadline,
        bytes calldata oldSig,
        bytes calldata newSig
    ) internal view {
        bytes32 digest = _hashLinkRequest(oldAddress, newAddress, oldNonce, newNonce, deadline);
        if (!SignatureChecker.isValidSignatureNow(oldAddress, digest, oldSig)) {
            revert InvalidSignature(oldAddress);
        }
        if (!SignatureChecker.isValidSignatureNow(newAddress, digest, newSig)) {
            revert InvalidSignature(newAddress);
        }
    }

    /// @notice Removes addr from its link group. Works even while paused — the safety valve for
    ///         a compromised or fraudulently linked address must stay available.
    /// @dev    Reverts if addr is itself a root with active members — root replacement is a
    ///         separate, deliberately unsupported operation in this version.
    /// @param addr The linked (non-root, or childless-root) address to remove
    function revokeLink(address addr) external onlyRole(VERIFIER_ROLE) {
        address root = canonical[addr];
        if (root == address(0)) revert NotLinked(addr);

        if (addr == root) {
            if (groupSize[root] > 0) revert CannotRevokeRootWithActiveMembers(root, groupSize[root]);
            delete canonical[addr];
            emit LinkRevoked(addr, root);
            return;
        }

        delete canonical[addr];
        groupSize[root] -= 1;
        _removeMember(root, addr);
        emit LinkRevoked(addr, root);
    }

    /// @dev Swap-and-pop removal from root's member list. O(1); member order is not preserved.
    function _removeMember(address root, address addr) internal {
        address[] storage list = _members[root];
        uint256 pos = _memberPos[addr]; // 1-based; always > 0 for a linked non-root address
        uint256 lastPos = list.length;
        if (pos != lastPos) {
            address moved = list[lastPos - 1];
            list[pos - 1] = moved;
            _memberPos[moved] = pos;
        }
        list.pop();
        delete _memberPos[addr];
    }

    /// @notice Lets any address invalidate its own outstanding signed-but-unsubmitted requests
    function bumpNonce() external {
        nonces[msg.sender] += 1;
        emit NonceBumped(msg.sender, nonces[msg.sender]);
    }

    // ──────────────────────────────────────────────────────────────────
    //  Views
    // ──────────────────────────────────────────────────────────────────

    /// @notice Returns the canonical root address for a given address (itself if never linked)
    /// @param addr The address to resolve
    function canonicalOf(address addr) external view returns (address) {
        address root = canonical[addr];
        return root == address(0) ? addr : root;
    }

    /// @notice Returns whether an address is currently part of a link group (root or member)
    /// @param addr The address to check
    function isLinked(address addr) external view returns (bool) {
        return canonical[addr] != address(0);
    }

    /// @notice Returns the active linked-member count for addr's group root
    /// @param addr Any address in the group (root or member)
    function groupSizeOf(address addr) external view returns (uint256) {
        address root = canonical[addr] == address(0) ? addr : canonical[addr];
        return groupSize[root];
    }

    /// @notice Returns the active linked members of addr's group, not including the root itself.
    ///         Lets clients list a group without scanning event logs, which public RPCs cap to
    ///         small block ranges. Order is not stable across revocations.
    /// @param addr Any address in the group (root or member)
    function membersOf(address addr) external view returns (address[] memory) {
        address root = canonical[addr] == address(0) ? addr : canonical[addr];
        return _members[root];
    }

    /// @notice Returns the EIP-712 digest for a LinkRequest — for off-chain signature construction
    function hashLinkRequest(
        address oldAddress,
        address newAddress,
        uint256 oldNonce,
        uint256 newNonce,
        uint256 deadline
    ) external view returns (bytes32) {
        return _hashLinkRequest(oldAddress, newAddress, oldNonce, newNonce, deadline);
    }

    // ──────────────────────────────────────────────────────────────────
    //  Internal helpers
    // ──────────────────────────────────────────────────────────────────

    function _hashLinkRequest(
        address oldAddress,
        address newAddress,
        uint256 oldNonce,
        uint256 newNonce,
        uint256 deadline
    ) internal view returns (bytes32) {
        bytes32 structHash = keccak256(
            abi.encode(LINK_REQUEST_TYPEHASH, oldAddress, newAddress, oldNonce, newNonce, deadline)
        );
        return _hashTypedDataV4(structHash);
    }
}
