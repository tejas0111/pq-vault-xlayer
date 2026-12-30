// SPDX-License-Identifier: MIT
pragma solidity 0.8.30;

import {Script, console2} from "forge-std/Script.sol";
import {PQVault} from "../src/PQVault.sol";

contract Deploy is Script {
    function run() external {
        address feeRecipient = vm.envAddress("FEE_RECIPIENT");
        vm.startBroadcast();
        PQVault vault = new PQVault(feeRecipient);
        vm.stopBroadcast();
        console2.log("PQVault", address(vault));
        console2.log("SBT", address(vault.sbt()));
        console2.log("feeRecipient", feeRecipient);
    }
}
