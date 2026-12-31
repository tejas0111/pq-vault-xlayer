import { parseAbi } from 'viem';

export const pqVaultAbi = parseAbi([
  'function registerPQKey(bytes pk, bytes sig, uint256 deadline)',
  'function depositOKB() payable',
  'function depositUSDT(uint256 amount)',
  'function withdrawOKB(uint256 amount, bytes pk, bytes sig, uint256 deadline)',
  'function withdrawUSDT(uint256 amount, bytes pk, bytes sig, uint256 deadline)',
  'function checkIn(bytes pk, bytes sig, uint256 deadline)',
  'function initiateRotation(bytes newPk, bytes pk, bytes sig, uint256 deadline)',
  'function initiateRecovery(bytes newPk)',
  'function cancelPending(address account, bytes pk, bytes sig, uint256 deadline)',
  'function finalizePending(address account)',
  'function claimFees(address token)',
  'function quoteFee(uint256 amount) view returns (uint256)',
  'function accounts(address) view returns (bytes32 pqKeyHash, bytes32 pendingKeyHash, uint64 pendingEta, uint8 pendingKind, uint256 pqNonce, uint256 okbBalance, uint256 usdtBalance, uint64 lastCheckInDay, uint64 streak, uint256 points)',
  'function feeRecipient() view returns (address)',
  'function FEE_BPS() view returns (uint256)',
  'function sbt() view returns (address)',
  'function totalOkb() view returns (uint256)',
  'function totalUsdt() view returns (uint256)',
  'function accruedFeesOkb() view returns (uint256)',
  'function accruedFeesUsdt() view returns (uint256)',
  'function MAX_OKB_TVL() view returns (uint256)',
  'function MAX_USDT_TVL() view returns (uint256)',
  'function ROTATION_DELAY() view returns (uint64)',
  'function RECOVERY_DELAY() view returns (uint64)',
  'function recoveryLockedUntil(address) view returns (uint64)',
]);

export const sbtAbi = parseAbi([
  'function balanceOf(address owner) view returns (uint256)',
  'function ownerOf(uint256 tokenId) view returns (address)',
  'function locked(uint256 tokenId) view returns (bool)',
]);

export const erc20Abi = parseAbi([
  'function approve(address spender, uint256 amount) returns (bool)',
  'function allowance(address owner, address spender) view returns (uint256)',
  'function balanceOf(address account) view returns (uint256)',
]);
