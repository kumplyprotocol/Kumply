// SPDX-License-Identifier: Apache-2.0
pragma solidity ^0.8.28;

/// @title PqKeyRegistry - first post-quantum key per address, and published post-quantum signatures
/// @notice Two things, both public records:
///         1. Any address can register the sha256 of its own ML-DSA-65 (NIST FIPS 204) public
///            key. Only the first registration per address is kept; later ones revert. That
///            record, with its block time, ties an issuer's post-quantum key to its classic
///            address before anyone could forge the classic key.
///         2. An address that registered a key can publish an ML-DSA-65 signature about a subject
///            address. The signature goes in an event; the contract keeps, per (signer, subject),
///            the block number of the last one, so readers fetch it with one getLogs call on one
///            block instead of scanning ranges.
/// @dev    Records facts and nothing else: no admin, no roles, no pause, no upgrade, no fees, and
///         it never holds or moves value. It stores key hashes and block numbers, never a key or
///         any personal data. It does not verify ML-DSA signatures (Avalanche C-Chain has no
///         native verification for them): it only checks the length. Verification happens
///         off-chain, in the KUMPLY SDK or a browser, against the statement the reader rebuilds
///         from AttestationStore.
/// @author KUMPLY Team
contract PqKeyRegistry {
    /// @notice ML-DSA-65 signature length in bytes (FIPS 204)
    uint256 public constant ML_DSA_65_SIGNATURE_BYTES = 3309;

    /// @notice The first key registered by an address
    struct FirstKey {
        bytes32 keyId;
        uint64 registeredAt;
    }

    /// @notice Thrown when the address already registered a key
    error AlreadyRegistered(address account, bytes32 keyId);
    /// @notice Thrown when the key id is zero
    error ZeroKeyId();
    /// @notice Thrown when an address that never registered a key tries to publish a signature
    error NotRegistered(address account);
    /// @notice Thrown when the signature is not 3309 bytes
    error BadSignatureLength(uint256 length);
    /// @notice Thrown when the subject is the zero address
    error ZeroSubject();

    /// @notice Emitted once per address, when it registers its first key
    event PqKeyRegistered(address indexed account, bytes32 keyId);

    /// @notice Emitted when a registered address publishes a signature about a subject
    /// @param signer The publishing address (for KUMPLY, the attestation's verifier)
    /// @param subject The address the signed statement is about
    /// @param digest sha256 of the signed statement's ABI encoding (see the SDK)
    /// @param keyId The signer's first registered key, which the signature must verify against
    /// @param signature The ML-DSA-65 signature, 3309 bytes
    event PqSignaturePublished(
        address indexed signer,
        address indexed subject,
        bytes32 indexed digest,
        bytes32 keyId,
        bytes signature
    );

    mapping(address => FirstKey) private _firstKey;

    /// @notice Block number of the last signature each signer published about each subject
    mapping(address => mapping(address => uint64)) public lastSignatureBlock;

    /// @notice Registers sha256(ML-DSA-65 public key) for the calling address. Works once.
    /// @param keyId sha256 of the caller's ML-DSA-65 public key (1952 bytes)
    function register(bytes32 keyId) external {
        if (keyId == bytes32(0)) revert ZeroKeyId();
        FirstKey memory existing = _firstKey[msg.sender];
        if (existing.keyId != bytes32(0)) revert AlreadyRegistered(msg.sender, existing.keyId);
        _firstKey[msg.sender] = FirstKey({keyId: keyId, registeredAt: uint64(block.timestamp)});
        emit PqKeyRegistered(msg.sender, keyId);
    }

    /// @notice The first key an address registered, and when. Zero values if it never registered.
    /// @param account The address to look up
    function firstKeyOf(address account) external view returns (bytes32 keyId, uint64 registeredAt) {
        FirstKey memory k = _firstKey[account];
        return (k.keyId, k.registeredAt);
    }

    /// @notice Publishes an ML-DSA-65 signature about `subject`, made with the caller's first key.
    ///         Only the caller's own slot is updated, so nobody can hide another signer's signature.
    /// @param subject The address the signed statement is about
    /// @param digest sha256 of the signed statement's ABI encoding
    /// @param signature The ML-DSA-65 signature (3309 bytes)
    function publishSignature(address subject, bytes32 digest, bytes calldata signature) external {
        if (subject == address(0)) revert ZeroSubject();
        bytes32 keyId = _firstKey[msg.sender].keyId;
        if (keyId == bytes32(0)) revert NotRegistered(msg.sender);
        if (signature.length != ML_DSA_65_SIGNATURE_BYTES) revert BadSignatureLength(signature.length);
        lastSignatureBlock[msg.sender][subject] = uint64(block.number);
        emit PqSignaturePublished(msg.sender, subject, digest, keyId, signature);
    }
}
