// SPDX-License-Identifier: MIT
pragma solidity 0.8.30;

import {Test} from "forge-std/Test.sol";
import {PQVault} from "../src/PQVault.sol";
import {PQVaultSBT} from "../src/PQVaultSBT.sol";
import {PQVaultHarness} from "./PQVaultHarness.sol";
import {MockUSDT} from "./mocks/MockUSDT.sol";

contract PQVaultTest is Test {
    PQVaultHarness vault;
    PQVaultSBT sbt;
    MockUSDT usdt;
    address feeRecipient = address(0xFEE);
    address alice = address(0xA11CE);
    address bob = address(0xB0B);
    bytes pk = new bytes(1952);
    bytes sig = new bytes(3309);
    bytes pk2 = new bytes(1952);

    function setUp() public {
        vm.warp(1_800_000_000);
        vault = new PQVaultHarness(feeRecipient);
        sbt = vault.sbt();
        usdt = vault.mockUsdt();
        vm.deal(alice, 100 ether);
        vm.deal(bob, 100 ether);
        pk[0] = 0x11;
        sig[0] = 0x22;
        pk2[0] = 0x33;
        vault.mintUsdt(alice, 30_000e6);
        vault.mintUsdt(bob, 30_000e6);
        vm.prank(alice);
        usdt.approve(address(vault), type(uint256).max);
        vm.prank(bob);
        usdt.approve(address(vault), type(uint256).max);
    }

    function _digest(
        PQVault.Action action, address account, bytes32 keyHash, address token,
        uint256 amount, bytes32 newKeyHash, uint256 nonce, uint256 deadline
    ) internal view returns (bytes32) {
        return keccak256(abi.encode(
            vault.DOMAIN(), block.chainid, address(vault), action, account, keyHash,
            token, amount, newKeyHash, nonce, deadline
        ));
    }

    function _nonce(address who) internal view returns (uint256) {
        PQVault.Account memory a = vault.getAccount(who);
        return a.pqNonce;
    }

    function _register(address who, bytes memory key, uint256 deadline) internal {
        bytes32 kh = keccak256(key);
        bytes32 d = _digest(PQVault.Action.Register, who, kh, address(0), 0, bytes32(0), 0, deadline);
        vault.setValidDigest(d, true);
        vm.prank(who);
        vault.registerPQKey(key, sig, deadline);
    }

    function _depositOKB(address who, uint256 amount) internal {
        vm.prank(who);
        vault.depositOKB{value: amount}();
    }

    function testRegisterAndDepositOKB() public {
        _register(alice, pk, block.timestamp + 1 hours);
        PQVault.Account memory a = vault.getAccount(alice);
        assertEq(a.pqKeyHash, keccak256(pk));
        assertEq(a.pqNonce, 1);
        assertEq(sbt.balanceOf(alice), 0);
        _depositOKB(alice, 1 ether);
        a = vault.getAccount(alice);
        assertEq(a.okbBalance, 1 ether);
        assertEq(vault.totalOkb(), 1 ether);
        assertEq(address(vault).balance, 1 ether);
        assertEq(sbt.balanceOf(alice), 1);
        uint256 id = uint256(uint160(alice));
        assertEq(sbt.ownerOf(id), alice);
        assertTrue(sbt.locked(id));
    }

    function testRegisterRejectsDuplicateBadLengthAndExpired() public {
        _register(alice, pk, block.timestamp + 1 hours);
        vm.prank(alice);
        vm.expectRevert(PQVault.AlreadyRegistered.selector);
        vault.registerPQKey(pk, sig, block.timestamp + 1 hours);

        bytes memory shortPk = new bytes(10);
        vm.prank(bob);
        vm.expectRevert(PQVault.InvalidLength.selector);
        vault.registerPQKey(shortPk, sig, block.timestamp + 1 hours);

        vm.prank(bob);
        vm.expectRevert(PQVault.Expired.selector);
        vault.registerPQKey(pk2, sig, block.timestamp - 1);
    }

    function testDepositRequiresRegistrationAndEnforcesCaps() public {
        vm.prank(alice);
        vm.expectRevert(PQVault.NotRegistered.selector);
        vault.depositOKB{value: 1 ether}();

        _register(alice, pk, block.timestamp + 1 hours);
        _depositOKB(alice, 20 ether);
        vm.prank(alice);
        vm.expectRevert(PQVault.CapExceeded.selector);
        vault.depositOKB{value: 1}();

        vm.prank(alice);
        vault.depositUSDT(20_000e6);
        vm.prank(alice);
        vm.expectRevert(PQVault.CapExceeded.selector);
        vault.depositUSDT(1);
    }

    function testWithdrawOKBRequiresEVMPQAndUpdatesAccounting() public {
        _register(alice, pk, block.timestamp + 1 hours);
        _depositOKB(alice, 1 ether);
        uint256 deadline = block.timestamp + 1 hours;
        bytes32 d = _digest(
            PQVault.Action.WithdrawOKB, alice, keccak256(pk), address(0), 1 ether,
            bytes32(0), _nonce(alice), deadline
        );
        vault.setValidDigest(d, true);
        uint256 beforeBalance = alice.balance;
        vm.prank(alice);
        vault.withdrawOKB(1 ether, pk, sig, deadline);

        uint256 fee = 0.0025 ether;
        assertEq(alice.balance, beforeBalance + 1 ether - fee);
        PQVault.Account memory a = vault.getAccount(alice);
        assertEq(a.okbBalance, 0);
        assertEq(a.pqNonce, 2);
        assertEq(vault.totalOkb(), 0);
        assertEq(vault.accruedFeesOkb(), fee);
        assertEq(address(vault).balance, fee);
        assertEq(vault.lastDigest(), d);
    }

    function testWithdrawRejectsWrongKeyInvalidSignatureExpiredAndReplay() public {
        _register(alice, pk, block.timestamp + 1 hours);
        _register(bob, pk2, block.timestamp + 1 hours);
        _depositOKB(alice, 1 ether);
        _depositOKB(bob, 1 ether);
        uint256 deadline = block.timestamp + 1 hours;

        vm.prank(bob);
        vm.expectRevert(PQVault.InvalidKey.selector);
        vault.withdrawOKB(0.1 ether, pk, sig, deadline);

        vm.prank(alice);
        vm.expectRevert(PQVault.InvalidSignature.selector);
        vault.withdrawOKB(0.1 ether, pk, sig, deadline);

        bytes32 expiredDigest = _digest(
            PQVault.Action.WithdrawOKB, alice, keccak256(pk), address(0), 0.1 ether,
            bytes32(0), _nonce(alice), block.timestamp - 1
        );
        vault.setValidDigest(expiredDigest, true);
        vm.prank(alice);
        vm.expectRevert(PQVault.Expired.selector);
        vault.withdrawOKB(0.1 ether, pk, sig, block.timestamp - 1);

        bytes32 d = _digest(
            PQVault.Action.WithdrawOKB, alice, keccak256(pk), address(0), 0.1 ether,
            bytes32(0), _nonce(alice), deadline
        );
        vault.setValidDigest(d, true);
        vm.prank(alice);
        vault.withdrawOKB(0.1 ether, pk, sig, deadline);
        vm.prank(alice);
        vm.expectRevert(PQVault.InvalidSignature.selector);
        vault.withdrawOKB(0.1 ether, pk, sig, deadline);
    }

    function testWithdrawUSDTAndClaimFees() public {
        _register(alice, pk, block.timestamp + 1 hours);
        vm.prank(alice);
        vault.depositUSDT(1_000e6);
        uint256 deadline = block.timestamp + 1 hours;
        bytes32 d = _digest(
            PQVault.Action.WithdrawUSDT, alice, keccak256(pk), address(usdt), 1_000e6,
            bytes32(0), _nonce(alice), deadline
        );
        vault.setValidDigest(d, true);
        vm.prank(alice);
        vault.withdrawUSDT(1_000e6, pk, sig, deadline);

        uint256 fee = 2_500_000;
        assertEq(vault.totalUsdt(), 0);
        assertEq(vault.accruedFeesUsdt(), fee);
        assertEq(usdt.balanceOf(address(vault)), fee);
        assertEq(usdt.balanceOf(alice), 30_000e6 - 1_000e6 + (1_000e6 - fee));

        vm.prank(bob);
        vm.expectRevert(PQVault.NotFeeRecipient.selector);
        vault.claimFees(address(usdt));

        uint256 feeBefore = usdt.balanceOf(feeRecipient);
        vm.prank(feeRecipient);
        vault.claimFees(address(usdt));
        assertEq(usdt.balanceOf(feeRecipient), feeBefore + fee);
        assertEq(vault.accruedFeesUsdt(), 0);
    }

    function testNormalRotationDelayCancelAndFinalize() public {
        _register(alice, pk, block.timestamp + 1 hours);
        _depositOKB(alice, 1 ether);
        uint256 deadline = block.timestamp + 1 hours;
        bytes32 oldKh = keccak256(pk);
        bytes32 newKh = keccak256(pk2);

        bytes32 d = _digest(PQVault.Action.InitiateRotation, alice, oldKh, address(0), 0, newKh, 1, deadline);
        vault.setValidDigest(d, true);
        vm.prank(alice);
        vault.initiateRotation(pk2, pk, sig, deadline);
        PQVault.Account memory a = vault.getAccount(alice);
        assertEq(a.pendingKeyHash, newKh);
        assertEq(a.pqNonce, 2);

        bytes32 c = _digest(PQVault.Action.CancelPending, alice, oldKh, address(0), 0, newKh, 2, deadline);
        vault.setValidDigest(c, true);
        vm.prank(bob);
        vault.cancelPending(alice, pk, sig, deadline);
        a = vault.getAccount(alice);
        assertEq(a.pendingKeyHash, bytes32(0));
        assertEq(a.pqNonce, 3);

        d = _digest(PQVault.Action.InitiateRotation, alice, oldKh, address(0), 0, newKh, 3, deadline);
        vault.setValidDigest(d, true);
        vm.prank(alice);
        vault.initiateRotation(pk2, pk, sig, deadline);
        a = vault.getAccount(alice);
        uint64 eta = a.pendingEta;
        assertEq(eta, uint64(block.timestamp + vault.ROTATION_DELAY()));
        vm.warp(eta - 1);
        vm.expectRevert(PQVault.NotReady.selector);
        vault.finalizePending(alice);
        vm.warp(eta);
        vault.finalizePending(alice);
        a = vault.getAccount(alice);
        assertEq(a.pqKeyHash, newKh);
        assertEq(a.pendingKeyHash, bytes32(0));
        assertEq(a.pqNonce, 5);
    }

    function testRecoveryCanBeCancelledByOldPQ() public {
        _register(alice, pk, block.timestamp + 1 hours);
        _depositOKB(alice, 1 ether);
        uint256 deadline = block.timestamp + 1 hours;
        bytes32 oldKh = keccak256(pk);
        bytes32 newKh = keccak256(pk2);

        vm.prank(alice);
        vault.initiateRecovery(pk2);
        PQVault.Account memory a = vault.getAccount(alice);
        assertEq(a.pendingKind, 2);
        assertEq(a.pendingKeyHash, newKh);
        assertEq(a.pqNonce, 2);

        bytes32 c = _digest(PQVault.Action.CancelPending, alice, oldKh, address(0), 0, newKh, 2, deadline);
        vault.setValidDigest(c, true);
        vm.prank(bob);
        vault.cancelPending(alice, pk, sig, deadline);
        a = vault.getAccount(alice);
        assertEq(a.pendingKeyHash, bytes32(0));
        assertEq(a.pqNonce, 3);
    }

    function testRecoveryCancelLocksRecoveryForSevenDays() public {
        _register(alice, pk, block.timestamp + 1 hours);
        _register(bob, pk2, block.timestamp + 1 hours);
        _depositOKB(alice, 1 ether);
        uint256 deadline = block.timestamp + 1 hours;
        bytes32 oldKh = keccak256(pk);
        bytes32 newKh = keccak256(pk2);

        // EVM-only recovery opened while the PQ key is still held.
        vm.prank(alice);
        vault.initiateRecovery(pk2);
        PQVault.Account memory a = vault.getAccount(alice);
        assertEq(a.pendingKind, 2);
        assertEq(a.pqNonce, 2);
        assertEq(vault.recoveryLockedUntil(alice), 0);

        // The current PQ key cancels it (relayed by bob, so cancellation is permissionless).
        bytes32 c = _digest(PQVault.Action.CancelPending, alice, oldKh, address(0), 0, newKh, 2, deadline);
        vault.setValidDigest(c, true);
        vm.prank(bob);
        vault.cancelPending(alice, pk, sig, deadline);

        uint64 lockUntil = vault.recoveryLockedUntil(alice);
        assertEq(vault.RECOVERY_DELAY(), 7 days);
        assertEq(lockUntil, uint64(block.timestamp + 7 days));
        a = vault.getAccount(alice);
        assertEq(a.pendingKeyHash, bytes32(0));
        assertEq(a.pqNonce, 3);

        // A stolen EVM key cannot immediately re-arm recovery: blocked at once and one second before expiry.
        vm.prank(alice);
        vm.expectRevert(PQVault.NotReady.selector);
        vault.initiateRecovery(pk2);

        vm.warp(lockUntil - 1);
        vm.prank(alice);
        vm.expectRevert(PQVault.NotReady.selector);
        vault.initiateRecovery(pk2);

        // The lockout is per-account: bob, who never cancelled a recovery, is unaffected.
        assertEq(vault.recoveryLockedUntil(bob), 0);

        // Once the 7-day lockout has passed, recovery can be initiated again.
        bytes memory pk3 = new bytes(1952);
        pk3[0] = 0x44;
        vm.warp(lockUntil);
        vm.prank(alice);
        vault.initiateRecovery(pk3);
        a = vault.getAccount(alice);
        assertEq(a.pendingKind, 2);
        assertEq(a.pendingKeyHash, keccak256(pk3));
        assertEq(a.pqNonce, 4);
        assertEq(a.pendingEta, uint64(lockUntil + 7 days));
    }

    function testRecoveryFinalizeAfterDelayAndCancelAfterEtaReverts() public {
        _register(alice, pk, block.timestamp + 1 hours);
        _depositOKB(alice, 1 ether);
        vm.prank(alice);
        vault.initiateRecovery(pk2);
        PQVault.Account memory a = vault.getAccount(alice);
        uint64 eta = a.pendingEta;
        assertEq(eta, uint64(block.timestamp + vault.RECOVERY_DELAY()));

        vm.warp(eta - 1);
        vm.expectRevert(PQVault.NotReady.selector);
        vault.finalizePending(alice);
        vm.warp(eta);

        bytes32 c = _digest(
            PQVault.Action.CancelPending, alice, keccak256(pk), address(0), 0,
            keccak256(pk2), a.pqNonce, block.timestamp + 1 hours
        );
        vault.setValidDigest(c, true);
        vm.prank(bob);
        vm.expectRevert(PQVault.Expired.selector);
        vault.cancelPending(alice, pk, sig, block.timestamp + 1 hours);

        vault.finalizePending(alice);
        a = vault.getAccount(alice);
        assertEq(a.pqKeyHash, keccak256(pk2));
        assertEq(a.pendingKeyHash, bytes32(0));
    }

    function testCheckInRequiresDepositAndAccruesStreakAndSbt() public {
        _register(alice, pk, block.timestamp + 3 days);
        uint256 deadline = block.timestamp + 3 days;
        vm.prank(alice);
        vm.expectRevert(PQVault.NoBalance.selector);
        vault.checkIn(pk, sig, deadline);

        _depositOKB(alice, 1 ether);
        uint256 day = block.timestamp / 1 days;
        bytes32 d = _digest(PQVault.Action.CheckIn, alice, keccak256(pk), address(0), 0, bytes32(0), 1, deadline);
        vault.setValidDigest(d, true);
        vm.prank(alice);
        vault.checkIn(pk, sig, deadline);
        PQVault.Account memory a = vault.getAccount(alice);
        assertEq(a.lastCheckInDay, uint64(day));
        assertEq(a.streak, 1);
        assertEq(a.points, 10);
        assertEq(a.pqNonce, 2);
        assertEq(sbt.balanceOf(alice), 1);

        vm.prank(alice);
        vm.expectRevert(PQVault.AlreadyCheckedIn.selector);
        vault.checkIn(pk, sig, deadline);

        vm.warp(block.timestamp + 1 days);
        d = _digest(PQVault.Action.CheckIn, alice, keccak256(pk), address(0), 0, bytes32(0), 2, deadline);
        vault.setValidDigest(d, true);
        vm.prank(alice);
        vault.checkIn(pk, sig, deadline);
        a = vault.getAccount(alice);
        assertEq(a.streak, 2);
        assertEq(a.points, 30);
        assertEq(a.pqNonce, 3);
    }

    function testSbtIsSoulboundAndOnlyVaultMints() public {
        _register(alice, pk, block.timestamp + 1 hours);
        _depositOKB(alice, 1 ether);
        uint256 id = uint256(uint160(alice));

        vm.prank(bob);
        vm.expectRevert(PQVaultSBT.NotMinter.selector);
        sbt.mint(bob);

        vm.prank(address(vault));
        vm.expectRevert(PQVaultSBT.AlreadyMinted.selector);
        sbt.mint(alice);

        vm.prank(alice);
        vm.expectRevert(PQVaultSBT.Soulbound.selector);
        sbt.transferFrom(alice, bob, id);

        vm.prank(alice);
        vm.expectRevert(PQVaultSBT.Soulbound.selector);
        sbt.approve(bob, id);
    }

    function testQuoteFeeAndReceiveReverts() public {
        assertEq(vault.quoteFee(1 ether), 0.0025 ether);
        assertEq(vault.quoteFee(1_000e6), 2_500_000);
        (bool ok,) = address(vault).call{value: 1 ether}("");
        assertFalse(ok);
    }
}
