// SPDX-License-Identifier: MIT
pragma solidity 0.8.30;

import {PQVault} from "../src/PQVault.sol";
import {MockUSDT} from "./mocks/MockUSDT.sol";

contract PQVaultHarness is PQVault {
    MockUSDT public mockUsdt;
    mapping(bytes32 => bool) public validDigests;
    bytes32 public lastDigest;

    constructor(address _feeRecipient) PQVault(_feeRecipient) {
        mockUsdt = new MockUSDT();
    }

    function _usdt() internal view override returns (address) {
        return address(mockUsdt);
    }

    function _verify(bytes calldata pk, bytes calldata sig, bytes32 digest) internal override returns (bool) {
        if (pk.length != 1952 || sig.length != 3309) return false;
        lastDigest = digest;
        return validDigests[digest];
    }

    function setValidDigest(bytes32 digest, bool valid) external {
        validDigests[digest] = valid;
    }

    function mintUsdt(address to, uint256 amount) external {
        mockUsdt.mint(to, amount);
    }
}
