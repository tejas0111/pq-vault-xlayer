import { useCallback, useEffect, useMemo, useState } from 'react';
import { toast } from 'sonner';
import { hexToBytes, zeroAddress, type Hex } from 'viem';
import { useKeyring } from '../keyring/KeyringProvider.js';
import { useEvmWallet } from '../wallet/EvmWalletProvider.js';
import { EXPLORER, VAULT_ADDRESS, publicClient } from '../config.js';
import {
  cancelPending,
  finalizePending,
  initiateRecovery,
  initiateRotation,
  readAccount,
  type VaultAccount,
  type VaultSigner,
  type VaultTx,
} from '../lib/index.js';

const ZERO = '0x0000000000000000000000000000000000000000000000000000000000000000';

function downloadJson(filename: string, text: string) {
  const blob = new Blob([text], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

function formatRemaining(seconds: bigint): string {
  if (seconds <= 0n) return 'ready';
  const s = Number(seconds);
  const d = Math.floor(s / 86400);
  const h = Math.floor((s % 86400) / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = s % 60;
  if (d > 0) return `${d}d ${h}h ${m}m`;
  if (h > 0) return `${h}h ${m}m ${sec}s`;
  return `${m}m ${sec}s`;
}

export function RotationPage() {
  const wallet = useEvmWallet();
  const keyring = useKeyring();
  const [account, setAccount] = useState<VaultAccount | null>(null);
  const [now, setNow] = useState(() => Math.floor(Date.now() / 1000));
  const [newPass, setNewPass] = useState('');
  const [newPublicKey, setNewPublicKey] = useState<Hex | null>(null);
  const [busy, setBusy] = useState(false);
  const [lastTx, setLastTx] = useState<Hex | null>(null);

  const vaultReady = VAULT_ADDRESS.toLowerCase() !== zeroAddress;

  const refresh = useCallback(async () => {
    if (!wallet.address || !vaultReady) return;
    try {
      setAccount(await readAccount(publicClient, VAULT_ADDRESS, wallet.address));
    } catch (e) {
      console.error(e);
    }
  }, [wallet.address, vaultReady]);

  useEffect(() => {
    void refresh();
    const timer = window.setInterval(() => {
      setNow(Math.floor(Date.now() / 1000));
      void refresh();
    }, 15000);
    return () => window.clearInterval(timer);
  }, [refresh]);

  useEffect(() => {
    const timer = window.setInterval(() => setNow(Math.floor(Date.now() / 1000)), 1000);
    return () => window.clearInterval(timer);
  }, []);

  const tx = useMemo<VaultTx | null>(() => {
    if (!wallet.address || !wallet.walletClient || !vaultReady) return null;
    return { publicClient, walletClient: wallet.walletClient, account: wallet.address, vault: VAULT_ADDRESS };
  }, [wallet.address, wallet.walletClient, vaultReady]);

  const signer = useMemo<VaultSigner | null>(() => {
    if (!tx || !keyring.payload) return null;
    return {
      ...tx,
      secretKey: hexToBytes(keyring.payload.secretKey),
      publicKey: hexToBytes(keyring.payload.publicKey),
    };
  }, [tx, keyring.payload]);

  async function generateNewKey() {
    if (!wallet.address) {
      toast.error('Connect your wallet first');
      return;
    }
    if (newPass.length < 10) {
      toast.error('New key passphrase must be at least 10 characters');
      return;
    }
    try {
      const { file, publicKey } = await keyring.createBackupKey(wallet.address, newPass);
      downloadJson(`pq-vault-new-key-${publicKey.slice(0, 10)}.json`, JSON.stringify(file, null, 2));
      setNewPublicKey(publicKey);
      setNewPass('');
      toast.success('New key generated. Backup downloaded. Store it safely before rotating.');
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'Failed to generate key');
    }
  }

  async function run(label: string, fn: () => Promise<Hex>) {
    setBusy(true);
    try {
      const hash = await fn();
      setLastTx(hash);
      toast.success(label);
      await refresh();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'Transaction failed');
    } finally {
      setBusy(false);
    }
  }

  if (!vaultReady) {
    return <div className="rounded-2xl border border-amber-500/30 bg-amber-500/5 p-5 text-sm text-amber-200">Set <code>VITE_VAULT_ADDRESS</code> after deployment.</div>;
  }

  if (!wallet.address) {
    return <div className="rounded-2xl border border-slate-800 bg-slate-950/60 p-5 text-sm text-slate-400">Connect your EVM wallet to manage rotation.</div>;
  }

  if (wallet.chainId !== 196) {
    return <div className="rounded-2xl border border-amber-500/30 bg-amber-500/5 p-5 text-sm text-amber-200">Switch to X Layer mainnet (chain 196).</div>;
  }

  const pending = !!account && account.pendingKeyHash !== ZERO;
  const remaining = pending && account ? account.pendingEta - BigInt(now) : 0n;
  const kind = account?.pendingKind === 2 ? 'Recovery' : 'Normal rotation';

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold text-white">Key rotation & recovery</h2>
        <p className="mt-1 text-sm text-slate-400">
          Normal rotation needs your EVM wallet + current PQ key and waits 48h. Recovery needs only your EVM wallet and waits 7 days; your current PQ key can cancel either one before finalization.
        </p>
      </div>

      {pending && account && (
        <div className="rounded-2xl border border-amber-500/30 bg-amber-500/5 p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-sm font-medium text-amber-200">{kind} pending</p>
              <p className="mt-1 break-all font-mono text-xs text-slate-300">new key {account.pendingKeyHash}</p>
              <p className="mt-1 text-sm text-amber-100">Finalize in: {formatRemaining(remaining)}</p>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                disabled={busy || !signer}
                onClick={() => void run('Pending rotation cancelled', () => cancelPending(signer!, wallet.address!))}
                className="rounded-xl border border-slate-600 px-4 py-2 text-sm text-slate-100 disabled:opacity-40"
              >
                Cancel with current PQ key
              </button>
              <button
                disabled={busy || !tx || remaining > 0n}
                onClick={() => void run('Rotation finalized', () => finalizePending(tx!, wallet.address!))}
                className="rounded-xl bg-amber-400 px-4 py-2 text-sm font-semibold text-slate-950 disabled:opacity-40"
              >
                Finalize
              </button>
            </div>
          </div>
          <p className="mt-3 text-xs text-slate-400">
            Cancellation is permissionless when signed by the current PQ key. After finalization, lock and import the new key backup.
          </p>
        </div>
      )}

      <div className="grid gap-4 lg:grid-cols-2">
        <section className="rounded-2xl border border-slate-800 bg-slate-950/60 p-5">
          <h3 className="font-medium text-white">1. Create the new PQ key</h3>
          <p className="mt-1 text-xs text-slate-400">The new key is generated locally and downloaded as an encrypted backup. It is not active until you finalize.</p>
          <input
            value={newPass}
            onChange={(e) => setNewPass(e.target.value)}
            type="password"
            placeholder="New key backup passphrase (10+ chars)"
            className="mt-3 w-full rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-sm outline-none focus:border-cyan-400"
          />
          <button disabled={busy || newPass.length < 10} onClick={() => void generateNewKey()} className="mt-3 rounded-xl bg-cyan-400 px-4 py-2 text-sm font-semibold text-slate-950 disabled:opacity-40">
            Generate + download new key backup
          </button>
          {newPublicKey && (
            <div className="mt-3 rounded-xl border border-emerald-500/20 bg-emerald-500/5 p-3 text-xs text-emerald-200">
              <p>New public key ready:</p>
              <p className="mt-1 break-all font-mono">{newPublicKey}</p>
              <p className="mt-2 text-amber-300">Keep the downloaded backup file and passphrase safe. If you lose both, the new key cannot be recovered.</p>
            </div>
          )}
        </section>

        <section className="rounded-2xl border border-slate-800 bg-slate-950/60 p-5">
          <h3 className="font-medium text-white">2. Initiate</h3>
          <div className="mt-3 space-y-4">
            <div>
              <button
                disabled={busy || !signer || !newPublicKey || pending}
                onClick={() => void run('Normal rotation initiated', () => initiateRotation(signer!, hexToBytes(newPublicKey!)))}
                className="rounded-xl bg-slate-100 px-4 py-2 text-sm font-semibold text-slate-950 disabled:opacity-40"
              >
                Initiate normal rotation (EVM + current PQ key)
              </button>
              <p className="mt-1 text-xs text-slate-500">48-hour delay. Current PQ key can cancel before finalization.</p>
            </div>
            <div className="rounded-xl border border-slate-800 p-3">
              <button
                disabled={busy || !tx || !newPublicKey || pending}
                onClick={() => void run('Recovery initiated', () => initiateRecovery(tx!, hexToBytes(newPublicKey!)))}
                className="rounded-xl border border-amber-500/40 px-4 py-2 text-sm font-semibold text-amber-200 disabled:opacity-40"
              >
                Initiate recovery (EVM wallet only)
              </button>
              <p className="mt-1 text-xs text-slate-500">7-day delay. Use if the current PQ key is lost. A stolen EVM key can initiate this, but the current PQ key can cancel permissionlessly before finalization.</p>
            </div>
          </div>
        </section>
      </div>

      <div className="rounded-2xl border border-slate-800 bg-slate-950/60 p-5 text-xs text-slate-400">
        <p className="font-medium text-slate-200">Current key</p>
        <p className="mt-1 break-all font-mono">{account?.pqKeyHash ?? '—'}</p>
        <p className="mt-2">Nonce {account?.pqNonce.toString() ?? '—'} · last check-in day {account?.lastCheckInDay.toString() ?? '—'} · streak {account?.streak.toString() ?? '—'}</p>
        {lastTx && (
          <p className="mt-2 text-emerald-300">
            Last tx: <a className="underline" href={`${EXPLORER}/evm/tx/${lastTx}`} target="_blank" rel="noreferrer">{lastTx.slice(0, 12)}…</a>
          </p>
        )}
      </div>
    </div>
  );
}
