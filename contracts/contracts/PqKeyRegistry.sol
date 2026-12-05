// SPDX-License-Identifier: Apache-2.0
pragma solidity ^0.8.28;

/// @title PqKeyRegistry - public record of each address's first post-quantum key
/// @notice Any address can register the sha256 of its own ML-DSA-65 (NIST FIPS 204) public key.
///         Only the first registration per address is kept; later ones revert. That record, with
///         its block time, is what ties an attestation issuer's post-quantum key to its classic
///         address before anyone could forge the classic key, so a key added later cannot be
///         passed off as the issuer's.
/// @dev    Records a fact and nothing else: no admin, no roles, no pause, no upgrade, no fees, and
///         it never holds or moves value. It stores a key hash, never a key or any personal data.
///         It does not verify ML-DSA signatures (Avalanche C-Chain has no native verification for
///         them); verification happens off-chain, in the KUMPLY SDK or a browser.
/// @author KUMPLY Team
contract PqKeyRegistry {
    /// @notice The first key registered by an address
    struct FirstKey {
        bytes32 keyId;
        uint64 registeredAt;
    }

    /// @notice Thrown when the address already registered a key
    error AlreadyRegistered(address account, bytes32 keyId);
    /// @notice Thrown when the key id is zero
    error ZeroKeyId();

    /// @notice Emitted once per address, when it registers its first key
    event PqKeyRegistered(address indexed account, bytes32 keyId);

    mapping(address => FirstKey) private _firstKey;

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
}
