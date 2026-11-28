// SPDX-License-Identifier: Apache-2.0
pragma solidity ^0.8.28;

import {ECDSA} from "@openzeppelin/contracts/utils/cryptography/ECDSA.sol";
import {IERC1271} from "@openzeppelin/contracts/interfaces/IERC1271.sol";

/// @title MockERC1271Wallet — Minimal ERC-1271 smart-contract wallet for tests
/// @dev    Validates signatures against a single hardcoded owner via ECDSA.recover. Stands in for
///         a Safe/multisig so IdentityLinkRegistry's SignatureChecker.isValidSignatureNow path
///         can be exercised without deploying a real multisig implementation.
contract MockERC1271Wallet is IERC1271 {
    address public immutable owner;

    constructor(address _owner) {
        owner = _owner;
    }

    function isValidSignature(bytes32 hash, bytes memory signature) external view override returns (bytes4) {
        if (ECDSA.recover(hash, signature) == owner) {
            return IERC1271.isValidSignature.selector;
        }
        return 0xffffffff;
    }
}
