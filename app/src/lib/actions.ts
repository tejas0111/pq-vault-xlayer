import {
  bytesToHex,
  encodeFunctionData,
  hexToBytes,
  zeroAddress,
  type Address,
  type Hex,
  type PublicClient,
  type WalletClient,
} from 'viem';
import { pqVaultAbi, erc20Abi, sbtAbi } from './abi.js';
import { buildVaultDigest, type VaultActionName } from './digest.js';
import { fingerprint, keygenFromSeed, signDigest } from './mldsa.js';
import { USDT_ADDRESS, ZERO_HASH } from '../config.js';

export interface VaultAccount {
  pqKeyHash: Hex;
  pendingKeyHash: Hex;
  pendingEta: bigint;
  pendingKind: number;
  pqNonce: bigint;
  okbBalance: bigint;
  usdtBalance: bigint;
  lastCheckInDay: bigint;
  streak: bigint;
  points: bigint;
}

export interface VaultMeta {
  feeRecipient: Address;
  feeBps: bigint;
  sbt: Address;
  totalOkb: bigint;
  totalUsdt: bigint;
  accruedFeesOkb: bigint;
  accruedFeesUsdt: bigint;
  maxOkb: bigint;
  maxUsdt: bigint;
  rotationDelay: bigint;
  recoveryDelay: bigint;
}

export interface VaultTx {
  publicClient: PublicClient;
  walletClient: WalletClient;
  account: Address;
  vault: Address;
}

export interface VaultSigner extends VaultTx {
  secretKey: Uint8Array;
  publicKey: Uint8Array;
}

export async function readAccount(
  publicClient: PublicClient,
  vault: Address,
  account: Address,
): Promise<VaultAccount> {
  const raw = (await publicClient.readContract({
    address: vault,
    abi: pqVaultAbi,
    functionName: 'accounts',
    args: [account],
  })) as readonly [Hex, Hex, bigint, number, bigint, bigint, bigint, bigint, bigint, bigint];
  return {
    pqKeyHash: raw[0],
    pendingKeyHash: raw[1],
    pendingEta: raw[2],
    pendingKind: raw[3],
    pqNonce: raw[4],
    okbBalance: raw[5],
    usdtBalance: raw[6],
    lastCheckInDay: raw[7],
    streak: raw[8],
    points: raw[9],
  };
}

export async function readVaultMeta(publicClient: PublicClient, vault: Address): Promise<VaultMeta> {
  const [
    feeRecipient,
    feeBps,
    sbt,
    totalOkb,
    totalUsdt,
    accruedFeesOkb,
    accruedFeesUsdt,
    maxOkb,
    maxUsdt,
    rotationDelay,
    recoveryDelay,
  ] = await Promise.all([
    publicClient.readContract({ address: vault, abi: pqVaultAbi, functionName: 'feeRecipient' }),
    publicClient.readContract({ address: vault, abi: pqVaultAbi, functionName: 'FEE_BPS' }),
    publicClient.readContract({ address: vault, abi: pqVaultAbi, functionName: 'sbt' }),
    publicClient.readContract({ address: vault, abi: pqVaultAbi, functionName: 'totalOkb' }),
    publicClient.readContract({ address: vault, abi: pqVaultAbi, functionName: 'totalUsdt' }),
    publicClient.readContract({ address: vault, abi: pqVaultAbi, functionName: 'accruedFeesOkb' }),
    publicClient.readContract({ address: vault, abi: pqVaultAbi, functionName: 'accruedFeesUsdt' }),
    publicClient.readContract({ address: vault, abi: pqVaultAbi, functionName: 'MAX_OKB_TVL' }),
    publicClient.readContract({ address: vault, abi: pqVaultAbi, functionName: 'MAX_USDT_TVL' }),
    publicClient.readContract({ address: vault, abi: pqVaultAbi, functionName: 'ROTATION_DELAY' }),
    publicClient.readContract({ address: vault, abi: pqVaultAbi, functionName: 'RECOVERY_DELAY' }),
  ]);
  return {
    feeRecipient: feeRecipient as Address,
    feeBps: feeBps as bigint,
    sbt: sbt as Address,
    totalOkb: totalOkb as bigint,
    totalUsdt: totalUsdt as bigint,
    accruedFeesOkb: accruedFeesOkb as bigint,
    accruedFeesUsdt: accruedFeesUsdt as bigint,
    maxOkb: maxOkb as bigint,
    maxUsdt: maxUsdt as bigint,
    rotationDelay: rotationDelay as bigint,
    recoveryDelay: recoveryDelay as bigint,
  };
}

export async function readRecoveryLockedUntil(publicClient: PublicClient, vault: Address, account: Address): Promise<bigint> {
  return publicClient.readContract({
    address: vault,
    abi: pqVaultAbi,
    functionName: 'recoveryLockedUntil',
    args: [account],
  }) as Promise<bigint>;
}

export async function readSbtBalance(publicClient: PublicClient, vault: Address, account: Address): Promise<bigint> {
  const sbt = (await publicClient.readContract({
    address: vault,
    abi: pqVaultAbi,
    functionName: 'sbt',
  })) as Address;
  return publicClient.readContract({
    address: sbt,
    abi: sbtAbi,
    functionName: 'balanceOf',
    args: [account],
  }) as Promise<bigint>;
}

async function submit(signer: VaultTx, data: Hex, value = 0n): Promise<Hex> {
  const hash = await signer.walletClient.sendTransaction({
    account: signer.account,
    to: signer.vault,
    data,
    value,
    chain: signer.walletClient.chain,
  });
  const receipt = await signer.publicClient.waitForTransactionReceipt({ hash });
  if (receipt.status !== 'success') {
    throw new Error(`Transaction reverted: ${hash}`);
  }
  return hash;
}

function deadlineFromNow(seconds = 900): bigint {
  return BigInt(Math.floor(Date.now() / 1000) + seconds);
}

async function buildAuth(
  signer: VaultSigner,
  action: VaultActionName,
  token: Address,
  amount: bigint,
  newKeyHash: Hex,
  nonce?: bigint,
): Promise<{ pk: Hex; sig: Hex; deadline: bigint; digest: Hex }> {
  const account = await readAccount(signer.publicClient, signer.vault, signer.account);
  const deadline = deadlineFromNow();
  const keyHash = fingerprint(signer.publicKey);
  const digest = buildVaultDigest({
    chainId: 196n,
    vault: signer.vault,
    action,
    account: signer.account,
    keyHash,
    token,
    amount,
    newKeyHash,
    nonce: nonce ?? account.pqNonce,
    deadline,
  });
  const sig = signDigest(signer.secretKey, digest);
  return { pk: bytesToHex(signer.publicKey), sig: bytesToHex(sig), deadline, digest };
}

export async function registerKey(signer: VaultSigner): Promise<Hex> {
  const account = await readAccount(signer.publicClient, signer.vault, signer.account);
  if (account.pqKeyHash !== ZERO_HASH) throw new Error('This account already has a PQ key registered');
  const deadline = deadlineFromNow();
  const keyHash = fingerprint(signer.publicKey);
  const digest = buildVaultDigest({
    chainId: 196n,
    vault: signer.vault,
    action: 'Register',
    account: signer.account,
    keyHash,
    token: zeroAddress,
    amount: 0n,
    newKeyHash: ZERO_HASH,
    nonce: 0n,
    deadline,
  });
  const sig = signDigest(signer.secretKey, digest);
  return submit(signer, encodeFunctionData({
    abi: pqVaultAbi,
    functionName: 'registerPQKey',
    args: [bytesToHex(signer.publicKey), bytesToHex(sig), deadline],
  }));
}

export async function depositOKB(signer: VaultSigner, value: bigint): Promise<Hex> {
  return submit(signer, encodeFunctionData({ abi: pqVaultAbi, functionName: 'depositOKB' }), value);
}

export async function depositUSDT(signer: VaultSigner, amount: bigint): Promise<Hex> {
  const approveHash = await signer.walletClient.sendTransaction({
    account: signer.account,
    to: USDT_ADDRESS,
    data: encodeFunctionData({ abi: erc20Abi, functionName: 'approve', args: [signer.vault, amount] }),
    chain: signer.walletClient.chain,
  });
  const approveReceipt = await signer.publicClient.waitForTransactionReceipt({ hash: approveHash });
  if (approveReceipt.status !== 'success') throw new Error(`Approve transaction reverted: ${approveHash}`);
  return submit(signer, encodeFunctionData({ abi: pqVaultAbi, functionName: 'depositUSDT', args: [amount] }));
}

export async function withdrawOKB(signer: VaultSigner, amount: bigint): Promise<Hex> {
  const auth = await buildAuth(signer, 'WithdrawOKB', zeroAddress, amount, ZERO_HASH);
  return submit(signer, encodeFunctionData({
    abi: pqVaultAbi,
    functionName: 'withdrawOKB',
    args: [amount, auth.pk, auth.sig, auth.deadline],
  }));
}

export async function withdrawUSDT(signer: VaultSigner, amount: bigint): Promise<Hex> {
  const auth = await buildAuth(signer, 'WithdrawUSDT', USDT_ADDRESS, amount, ZERO_HASH);
  return submit(signer, encodeFunctionData({
    abi: pqVaultAbi,
    functionName: 'withdrawUSDT',
    args: [amount, auth.pk, auth.sig, auth.deadline],
  }));
}

export async function checkIn(signer: VaultSigner): Promise<Hex> {
  const auth = await buildAuth(signer, 'CheckIn', zeroAddress, 0n, ZERO_HASH);
  return submit(signer, encodeFunctionData({
    abi: pqVaultAbi,
    functionName: 'checkIn',
    args: [auth.pk, auth.sig, auth.deadline],
  }));
}

export async function initiateRotation(signer: VaultSigner, newPublicKey: Uint8Array): Promise<Hex> {
  const newKeyHash = fingerprint(newPublicKey);
  const auth = await buildAuth(signer, 'InitiateRotation', zeroAddress, 0n, newKeyHash);
  return submit(signer, encodeFunctionData({
    abi: pqVaultAbi,
    functionName: 'initiateRotation',
    args: [bytesToHex(newPublicKey), auth.pk, auth.sig, auth.deadline],
  }));
}

export async function initiateRecovery(signer: VaultTx, newPublicKey: Uint8Array): Promise<Hex> {
  return submit(signer, encodeFunctionData({
    abi: pqVaultAbi,
    functionName: 'initiateRecovery',
    args: [bytesToHex(newPublicKey)],
  }));
}

export async function cancelPending(signer: VaultSigner, targetAccount: Address): Promise<Hex> {
  const account = await readAccount(signer.publicClient, signer.vault, targetAccount);
  if (account.pendingKeyHash === ZERO_HASH) throw new Error('No pending rotation');
  const deadline = deadlineFromNow();
  const keyHash = fingerprint(signer.publicKey);
  if (keyHash.toLowerCase() !== account.pqKeyHash.toLowerCase()) {
    throw new Error('The connected PQ key is not the current key for this account');
  }
  const digest = buildVaultDigest({
    chainId: 196n,
    vault: signer.vault,
    action: 'CancelPending',
    account: targetAccount,
    keyHash,
    token: zeroAddress,
    amount: 0n,
    newKeyHash: account.pendingKeyHash,
    nonce: account.pqNonce,
    deadline,
  });
  const sig = signDigest(signer.secretKey, digest);
  return submit(signer, encodeFunctionData({
    abi: pqVaultAbi,
    functionName: 'cancelPending',
    args: [targetAccount, bytesToHex(signer.publicKey), bytesToHex(sig), deadline],
  }));
}

export async function finalizePending(signer: VaultTx, targetAccount: Address): Promise<Hex> {
  return submit(signer, encodeFunctionData({
    abi: pqVaultAbi,
    functionName: 'finalizePending',
    args: [targetAccount],
  }));
}

export function keyFromSeedHex(seedHex: Hex): { secretKey: Uint8Array; publicKey: Uint8Array } {
  const seed = hexToBytes(seedHex);
  if (seed.length !== 32) throw new Error('Seed must be 32 bytes');
  const pair = keygenFromSeed(seed);
  seed.fill(0);
  return pair;
}
