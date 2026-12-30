import { readFileSync, writeFileSync, existsSync, chmodSync } from 'node:fs';
import {
  bytesToHex,
  createPublicClient,
  createWalletClient,
  encodeFunctionData,
  formatEther,
  formatUnits,
  hexToBytes,
  http,
  parseEther,
  parseUnits,
  zeroAddress,
  type Address,
  type Hex,
} from 'viem';
import { privateKeyToAccount } from 'viem/accounts';
import { pqVaultAbi, erc20Abi } from '../src/lib/abi.js';
import { buildVaultDigest, type VaultActionName } from '../src/lib/digest.js';
import { fingerprint, keygenFromSeed, signDigest } from '../src/lib/mldsa.js';

const RPC = process.env.RPC_URL ?? 'https://rpc.xlayer.tech';
const VAULT = (process.env.VAULT ?? process.env.VITE_VAULT_ADDRESS) as Address;
const USDT = '0x1E4a5963aBFD975d8c9021ce480b42188849D41d' as const;
const KEY_FILE = '/tmp/pq-vault-smoke-key.json';
const ZERO = '0x0000000000000000000000000000000000000000000000000000000000000000' as const;

if (!VAULT || VAULT === zeroAddress) throw new Error('Set VAULT or VITE_VAULT_ADDRESS');
if (!process.env.PRIVATE_KEY) throw new Error('Set PRIVATE_KEY in env (do not paste in chat)');

const publicClient = createPublicClient({ transport: http(RPC) });
const account = privateKeyToAccount(process.env.PRIVATE_KEY as Hex);
const walletClient = createWalletClient({ account, transport: http(RPC) });

type KeyPair = { secretKey: Uint8Array; publicKey: Uint8Array };

function loadKey(): KeyPair | null {
  if (!existsSync(KEY_FILE)) return null;
  const data = JSON.parse(readFileSync(KEY_FILE, 'utf8')) as { secretKey: Hex; publicKey: Hex };
  return { secretKey: hexToBytes(data.secretKey), publicKey: hexToBytes(data.publicKey) };
}

function saveKey(pair: KeyPair) {
  writeFileSync(KEY_FILE, JSON.stringify({ secretKey: bytesToHex(pair.secretKey), publicKey: bytesToHex(pair.publicKey) }));
  chmodSync(KEY_FILE, 0o600);
}

function newKey(): KeyPair {
  const seed = crypto.getRandomValues(new Uint8Array(32));
  const pair = keygenFromSeed(seed);
  seed.fill(0);
  saveKey(pair);
  return pair;
}

async function readAccount() {
  const raw = (await publicClient.readContract({
    address: VAULT,
    abi: pqVaultAbi,
    functionName: 'accounts',
    args: [account.address],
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

async function send(label: string, data: Hex, value = 0n): Promise<Hex> {
  const hash = await walletClient.sendTransaction({ account, to: VAULT, data, value });
  const receipt = await publicClient.waitForTransactionReceipt({ hash });
  console.log(`${label}: ${hash} (status ${receipt.status})`);
  return hash;
}

function deadline(seconds = 900): bigint {
  return BigInt(Math.floor(Date.now() / 1000) + seconds);
}

async function auth(pair: KeyPair, action: VaultActionName, token: Address, amount: bigint, newKeyHash: Hex, nonce: bigint) {
  const d = deadline();
  const digest = buildVaultDigest({
    chainId: 196n,
    vault: VAULT,
    action,
    account: account.address,
    keyHash: fingerprint(pair.publicKey),
    token,
    amount,
    newKeyHash,
    nonce,
    deadline: d,
  });
  const sig = signDigest(pair.secretKey, digest);
  return { pk: bytesToHex(pair.publicKey), sig: bytesToHex(sig), deadline: d };
}

async function main() {
  const code = await publicClient.getCode({ address: VAULT });
  if (!code || code === '0x') throw new Error(`No contract at ${VAULT}`);
  console.log('vault:', VAULT);
  console.log('deployer:', account.address);
  console.log('okb balance:', formatEther(await publicClient.getBalance({ address: account.address })));

  let acc = await readAccount();
  let pair = loadKey();
  if (acc.pqKeyHash === ZERO) {
    pair = newKey();
    const d = deadline();
    const digest = buildVaultDigest({
      chainId: 196n,
      vault: VAULT,
      action: 'Register',
      account: account.address,
      keyHash: fingerprint(pair.publicKey),
      token: zeroAddress,
      amount: 0n,
      newKeyHash: ZERO,
      nonce: 0n,
      deadline: d,
    });
    const sig = signDigest(pair.secretKey, digest);
    await send('register', encodeFunctionData({
      abi: pqVaultAbi,
      functionName: 'registerPQKey',
      args: [bytesToHex(pair.publicKey), bytesToHex(sig), d],
    }));
    acc = await readAccount();
  } else {
    if (!pair) throw new Error('Account already registered and /tmp/pq-vault-smoke-key.json is missing');
    if (fingerprint(pair.publicKey).toLowerCase() !== acc.pqKeyHash.toLowerCase()) {
      throw new Error('Saved smoke key does not match the registered key hash');
    }
    console.log('key already registered; reusing saved smoke key');
  }

  const okbDeposit = parseEther(process.env.SMOKE_OKB ?? '0.005');
  if (okbDeposit > 0n) {
    await send('depositOKB', encodeFunctionData({ abi: pqVaultAbi, functionName: 'depositOKB' }), okbDeposit);
  }

  acc = await readAccount();
  if (acc.okbBalance + acc.usdtBalance > 0n) {
    const a = await auth(pair, 'CheckIn', zeroAddress, 0n, ZERO, acc.pqNonce);
    await send('checkIn', encodeFunctionData({ abi: pqVaultAbi, functionName: 'checkIn', args: [a.pk, a.sig, a.deadline] }));
  }

  acc = await readAccount();
  const okbWithdraw = parseEther(process.env.SMOKE_WITHDRAW_OKB ?? '0.001');
  if (okbWithdraw > 0n && acc.okbBalance >= okbWithdraw) {
    const a = await auth(pair, 'WithdrawOKB', zeroAddress, okbWithdraw, ZERO, acc.pqNonce);
    await send('withdrawOKB', encodeFunctionData({
      abi: pqVaultAbi,
      functionName: 'withdrawOKB',
      args: [okbWithdraw, a.pk, a.sig, a.deadline],
    }));
  }

  const usdtAmount = parseUnits(process.env.SMOKE_USDT ?? '0', 6);
  if (usdtAmount > 0n) {
    const bal = (await publicClient.readContract({ address: USDT, abi: erc20Abi, functionName: 'balanceOf', args: [account.address] })) as bigint;
    if (bal >= usdtAmount) {
      const approveHash = await walletClient.sendTransaction({
        account,
        to: USDT,
        data: encodeFunctionData({ abi: erc20Abi, functionName: 'approve', args: [VAULT, usdtAmount] }),
      });
      await publicClient.waitForTransactionReceipt({ hash: approveHash });
      console.log('approve USDT:', approveHash);
      await send('depositUSDT', encodeFunctionData({ abi: pqVaultAbi, functionName: 'depositUSDT', args: [usdtAmount] }));
      acc = await readAccount();
      const a = await auth(pair, 'WithdrawUSDT', USDT, usdtAmount / 2n, ZERO, acc.pqNonce);
      await send('withdrawUSDT', encodeFunctionData({
        abi: pqVaultAbi,
        functionName: 'withdrawUSDT',
        args: [usdtAmount / 2n, a.pk, a.sig, a.deadline],
      }));
    } else {
      console.log(`skip USDT smoke: deployer USDT balance ${formatUnits(bal, 6)} < ${process.env.SMOKE_USDT}`);
    }
  }

  // Rotation + cancel (no waiting on mainnet)
  acc = await readAccount();
  if (acc.pendingKeyHash === ZERO) {
    const next = newKey();
    const newKh = fingerprint(next.publicKey);
    const a = await auth(pair, 'InitiateRotation', zeroAddress, 0n, newKh, acc.pqNonce);
    await send('initiateRotation', encodeFunctionData({
      abi: pqVaultAbi,
      functionName: 'initiateRotation',
      args: [bytesToHex(next.publicKey), a.pk, a.sig, a.deadline],
    }));
    acc = await readAccount();
    const c = await auth(pair, 'CancelPending', zeroAddress, 0n, acc.pendingKeyHash, acc.pqNonce);
    await send('cancelPending', encodeFunctionData({
      abi: pqVaultAbi,
      functionName: 'cancelPending',
      args: [account.address, c.pk, c.sig, c.deadline],
    }));
  }

  // Recovery + cancel (no waiting on mainnet). v2 locks recovery for 7 days after a recovery cancel.
  acc = await readAccount();
  if (acc.pendingKeyHash === ZERO) {
    const next = newKey();
    try {
      await send('initiateRecovery', encodeFunctionData({
        abi: pqVaultAbi,
        functionName: 'initiateRecovery',
        args: [bytesToHex(next.publicKey)],
      }));
      acc = await readAccount();
      const c = await auth(pair, 'CancelPending', zeroAddress, 0n, acc.pendingKeyHash, acc.pqNonce);
      await send('cancelPending recovery', encodeFunctionData({
        abi: pqVaultAbi,
        functionName: 'cancelPending',
        args: [account.address, c.pk, c.sig, c.deadline],
      }));
      console.log('recovery cooldown active after cancel (prevents EVM-only grief loop)');
    } catch (e) {
      console.log('recovery skipped (expected if cooldown active):', e instanceof Error ? e.message : e);
    }
  }

  const finalAcc = await readAccount();
  console.log('final nonce:', finalAcc.pqNonce.toString(), 'okb:', formatEther(finalAcc.okbBalance), 'usdt:', formatUnits(finalAcc.usdtBalance, 6), 'points:', finalAcc.points.toString());
}

main().catch((e) => {
  console.error(e instanceof Error ? e.message : e);
  process.exit(1);
});
