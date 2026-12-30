// SPDX-License-Identifier: MIT
pragma solidity 0.8.30;

import {PQVaultSBT} from "./PQVaultSBT.sol";

interface IERC20 {
    function transfer(address to, uint256 amount) external returns (bool);
    function transferFrom(address from, address to, uint256 amount) external returns (bool);
    function balanceOf(address account) external view returns (uint256);
}

contract PQVault {
    address public constant ML_DSA_PRECOMPILE = 0x786C617965720000000000000000000000000100;
    address public constant USDT = 0x1E4a5963aBFD975d8c9021ce480b42188849D41d;
    uint256 public constant FEE_BPS = 25;
    uint256 public constant BPS_DENOM = 10_000;
    uint256 public constant MAX_OKB_TVL = 20 ether;
    uint256 public constant MAX_USDT_TVL = 20_000e6;
    uint64 public constant ROTATION_DELAY = 2 days;
    uint64 public constant RECOVERY_DELAY = 7 days;
    bytes32 public constant DOMAIN = keccak256("pq-vault/v1");

    enum Action {
        Register,
        WithdrawOKB,
        WithdrawUSDT,
        InitiateRotation,
        CancelPending,
        CheckIn
    }

    struct Account {
        bytes32 pqKeyHash;
        bytes32 pendingKeyHash;
        uint64 pendingEta;
        uint8 pendingKind;
        uint256 pqNonce;
        uint256 okbBalance;
        uint256 usdtBalance;
        uint64 lastCheckInDay;
        uint64 streak;
        uint256 points;
    }

    mapping(address => Account) public accounts;
    mapping(address => uint64) public recoveryLockedUntil;
    uint256 public totalOkb;
    uint256 public totalUsdt;
    uint256 public accruedFeesOkb;
    uint256 public accruedFeesUsdt;
    address public immutable feeRecipient;
    PQVaultSBT public immutable sbt;
    uint256 private _status = 1;

    error AlreadyRegistered();
    error NotRegistered();
    error InvalidKey();
    error InvalidSignature();
    error InvalidLength();
    error Expired();
    error InvalidAmount();
    error InsufficientBalance();
    error CapExceeded();
    error PendingExists();
    error NoPending();
    error NotReady();
    error TransferFailed();
    error NotFeeRecipient();
    error InvalidToken();
    error Reentrancy();
    error AlreadyCheckedIn();
    error NoBalance();

    event KeyRegistered(address indexed account, bytes32 indexed keyHash);
    event Deposited(address indexed account, address indexed token, uint256 amount);
    event Withdrawn(address indexed account, address indexed token, uint256 amount, uint256 fee, uint256 nonce);
    event RotationInitiated(address indexed account, bytes32 indexed oldKeyHash, bytes32 indexed newKeyHash, uint8 kind, uint64 eta);
    event RotationCancelled(address indexed account, bytes32 indexed cancelledKeyHash);
    event RotationFinalized(address indexed account, bytes32 indexed oldKeyHash, bytes32 indexed newKeyHash);
    event FeesClaimed(address indexed recipient, address indexed token, uint256 amount);
    event CheckedIn(address indexed account, uint64 day, uint64 streak, uint256 points);

    modifier nonReentrant() {
        if (_status != 1) revert Reentrancy();
        _status = 2;
        _;
        _status = 1;
    }

    constructor(address _feeRecipient) {
        if (_feeRecipient == address(0)) revert InvalidAmount();
        feeRecipient = _feeRecipient;
        sbt = new PQVaultSBT();
    }

    receive() external payable {
        revert InvalidAmount();
    }

    fallback() external payable {
        revert InvalidAmount();
    }

    function _usdt() internal view virtual returns (address) {
        return USDT;
    }

    function _verify(bytes calldata pk, bytes calldata sig, bytes32 digest) internal virtual returns (bool) {
        if (pk.length != 1952 || sig.length != 3309) return false;
        (bool ok, bytes memory out) = ML_DSA_PRECOMPILE.staticcall(abi.encodePacked(pk, sig, digest));
        return ok && out.length == 32 && abi.decode(out, (uint256)) == 1;
    }

    function _digest(
        Action action, address account, bytes32 keyHash, address token,
        uint256 amount, bytes32 newKeyHash, uint256 nonce, uint256 deadline
    ) internal view returns (bytes32) {
        return keccak256(abi.encode(
            DOMAIN, block.chainid, address(this), action, account, keyHash,
            token, amount, newKeyHash, nonce, deadline
        ));
    }

    function _authorize(
        Account storage a, address account, bytes calldata pk, bytes calldata sig,
        Action action, address token, uint256 amount, bytes32 newKeyHash, uint256 deadline
    ) internal {
        if (a.pqKeyHash == bytes32(0)) revert NotRegistered();
        if (block.timestamp > deadline) revert Expired();
        bytes32 kh = keccak256(pk);
        if (kh != a.pqKeyHash) revert InvalidKey();
        bytes32 d = _digest(action, account, kh, token, amount, newKeyHash, a.pqNonce, deadline);
        if (!_verify(pk, sig, d)) revert InvalidSignature();
        a.pqNonce++;
    }

    function _mintSbtIfNeeded(address account) internal {
        if (sbt.balanceOf(account) == 0) sbt.mint(account);
    }

    function registerPQKey(bytes calldata pk, bytes calldata sig, uint256 deadline) external {
        Account storage a = accounts[msg.sender];
        if (a.pqKeyHash != bytes32(0)) revert AlreadyRegistered();
        if (block.timestamp > deadline) revert Expired();
        if (pk.length != 1952 || sig.length != 3309) revert InvalidLength();
        bytes32 kh = keccak256(pk);
        bytes32 d = _digest(Action.Register, msg.sender, kh, address(0), 0, bytes32(0), 0, deadline);
        if (!_verify(pk, sig, d)) revert InvalidSignature();
        a.pqKeyHash = kh;
        a.pqNonce = 1;
        emit KeyRegistered(msg.sender, kh);
    }

    function depositOKB() external payable {
        Account storage a = accounts[msg.sender];
        if (a.pqKeyHash == bytes32(0)) revert NotRegistered();
        if (msg.value == 0) revert InvalidAmount();
        if (totalOkb + msg.value > MAX_OKB_TVL) revert CapExceeded();
        a.okbBalance += msg.value;
        totalOkb += msg.value;
        _mintSbtIfNeeded(msg.sender);
        emit Deposited(msg.sender, address(0), msg.value);
    }

    function depositUSDT(uint256 amount) external nonReentrant {
        Account storage a = accounts[msg.sender];
        if (a.pqKeyHash == bytes32(0)) revert NotRegistered();
        if (amount == 0) revert InvalidAmount();
        if (totalUsdt + amount > MAX_USDT_TVL) revert CapExceeded();
        uint256 before = IERC20(_usdt()).balanceOf(address(this));
        if (!IERC20(_usdt()).transferFrom(msg.sender, address(this), amount)) revert TransferFailed();
        uint256 received = IERC20(_usdt()).balanceOf(address(this)) - before;
        if (received != amount) revert TransferFailed();
        a.usdtBalance += received;
        totalUsdt += received;
        _mintSbtIfNeeded(msg.sender);
        emit Deposited(msg.sender, _usdt(), received);
    }

    function withdrawOKB(uint256 amount, bytes calldata pk, bytes calldata sig, uint256 deadline) external nonReentrant {
        Account storage a = accounts[msg.sender];
        if (amount == 0) revert InvalidAmount();
        if (amount > a.okbBalance) revert InsufficientBalance();
        _authorize(a, msg.sender, pk, sig, Action.WithdrawOKB, address(0), amount, bytes32(0), deadline);
        uint256 fee = quoteFee(amount);
        uint256 net = amount - fee;
        a.okbBalance -= amount;
        totalOkb -= amount;
        accruedFeesOkb += fee;
        (bool ok,) = payable(msg.sender).call{value: net}("");
        if (!ok) revert TransferFailed();
        emit Withdrawn(msg.sender, address(0), amount, fee, a.pqNonce - 1);
    }

    function withdrawUSDT(uint256 amount, bytes calldata pk, bytes calldata sig, uint256 deadline) external nonReentrant {
        Account storage a = accounts[msg.sender];
        if (amount == 0) revert InvalidAmount();
        if (amount > a.usdtBalance) revert InsufficientBalance();
        _authorize(a, msg.sender, pk, sig, Action.WithdrawUSDT, _usdt(), amount, bytes32(0), deadline);
        uint256 fee = quoteFee(amount);
        uint256 net = amount - fee;
        a.usdtBalance -= amount;
        totalUsdt -= amount;
        accruedFeesUsdt += fee;
        if (!IERC20(_usdt()).transfer(msg.sender, net)) revert TransferFailed();
        emit Withdrawn(msg.sender, _usdt(), amount, fee, a.pqNonce - 1);
    }

    function checkIn(bytes calldata pk, bytes calldata sig, uint256 deadline) external {
        Account storage a = accounts[msg.sender];
        if (a.pqKeyHash == bytes32(0)) revert NotRegistered();
        if (a.okbBalance + a.usdtBalance == 0) revert NoBalance();
        uint64 day = uint64(block.timestamp / 1 days);
        if (day <= a.lastCheckInDay) revert AlreadyCheckedIn();
        _authorize(a, msg.sender, pk, sig, Action.CheckIn, address(0), 0, bytes32(0), deadline);
        if (a.lastCheckInDay + 1 == day) {
            a.streak += 1;
        } else {
            a.streak = 1;
        }
        a.lastCheckInDay = day;
        a.points += uint256(a.streak) * 10;
        _mintSbtIfNeeded(msg.sender);
        emit CheckedIn(msg.sender, day, a.streak, a.points);
    }

    function initiateRotation(bytes calldata newPk, bytes calldata pk, bytes calldata sig, uint256 deadline) external {
        Account storage a = accounts[msg.sender];
        if (a.pendingKeyHash != bytes32(0)) revert PendingExists();
        if (newPk.length != 1952) revert InvalidLength();
        bytes32 newKh = keccak256(newPk);
        if (newKh == bytes32(0) || newKh == a.pqKeyHash) revert InvalidKey();
        _authorize(a, msg.sender, pk, sig, Action.InitiateRotation, address(0), 0, newKh, deadline);
        a.pendingKeyHash = newKh;
        a.pendingEta = uint64(block.timestamp + ROTATION_DELAY);
        a.pendingKind = 1;
        emit RotationInitiated(msg.sender, a.pqKeyHash, newKh, 1, a.pendingEta);
    }

    function initiateRecovery(bytes calldata newPk) external {
        Account storage a = accounts[msg.sender];
        if (a.pqKeyHash == bytes32(0)) revert NotRegistered();
        if (a.pendingKeyHash != bytes32(0)) revert PendingExists();
        if (block.timestamp < recoveryLockedUntil[msg.sender]) revert NotReady();
        if (newPk.length != 1952) revert InvalidLength();
        bytes32 newKh = keccak256(newPk);
        if (newKh == bytes32(0) || newKh == a.pqKeyHash) revert InvalidKey();
        a.pqNonce++;
        a.pendingKeyHash = newKh;
        a.pendingEta = uint64(block.timestamp + RECOVERY_DELAY);
        a.pendingKind = 2;
        emit RotationInitiated(msg.sender, a.pqKeyHash, newKh, 2, a.pendingEta);
    }

    function cancelPending(address account, bytes calldata pk, bytes calldata sig, uint256 deadline) external {
        Account storage a = accounts[account];
        if (a.pendingKeyHash == bytes32(0)) revert NoPending();
        if (block.timestamp >= a.pendingEta) revert Expired();
        uint8 kind = a.pendingKind;
        _authorize(a, account, pk, sig, Action.CancelPending, address(0), 0, a.pendingKeyHash, deadline);
        bytes32 cancelled = a.pendingKeyHash;
        a.pendingKeyHash = bytes32(0);
        a.pendingEta = 0;
        a.pendingKind = 0;
        if (kind == 2) {
            recoveryLockedUntil[account] = uint64(block.timestamp + RECOVERY_DELAY);
        }
        emit RotationCancelled(account, cancelled);
    }

    function finalizePending(address account) external {
        Account storage a = accounts[account];
        if (a.pendingKeyHash == bytes32(0)) revert NoPending();
        if (block.timestamp < a.pendingEta) revert NotReady();
        bytes32 oldKh = a.pqKeyHash;
        bytes32 newKh = a.pendingKeyHash;
        a.pqKeyHash = newKh;
        a.pendingKeyHash = bytes32(0);
        a.pendingEta = 0;
        a.pendingKind = 0;
        a.pqNonce++;
        emit RotationFinalized(account, oldKh, newKh);
    }

    function claimFees(address token) external nonReentrant {
        if (msg.sender != feeRecipient) revert NotFeeRecipient();
        if (token == address(0)) {
            uint256 amount = accruedFeesOkb;
            if (amount == 0) revert InvalidAmount();
            accruedFeesOkb = 0;
            (bool ok,) = payable(feeRecipient).call{value: amount}("");
            if (!ok) revert TransferFailed();
            emit FeesClaimed(feeRecipient, address(0), amount);
        } else if (token == _usdt()) {
            uint256 amount = accruedFeesUsdt;
            if (amount == 0) revert InvalidAmount();
            accruedFeesUsdt = 0;
            if (!IERC20(_usdt()).transfer(feeRecipient, amount)) revert TransferFailed();
            emit FeesClaimed(feeRecipient, _usdt(), amount);
        } else {
            revert InvalidToken();
        }
    }

    function quoteFee(uint256 amount) public pure returns (uint256) {
        return (amount * FEE_BPS) / BPS_DENOM;
    }

    function getAccount(address account) external view returns (Account memory) {
        return accounts[account];
    }
}
