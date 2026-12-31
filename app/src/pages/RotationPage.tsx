import { useCallback, useEffect, useMemo, useState } from 'react';
import { toast } from 'sonner';
import { hexToBytes, zeroAddress, type Hex } from 'viem';
import { Check, ExternalLink, Hourglass, KeyRound, Lock, RefreshCw, Undo2 } from 'lucide-react';
import { useKeyring } from '../keyring/KeyringProvider.js';
import { useEvmWallet } from '../wallet/EvmWalletProvider.js';
import { EXPLORER, VAULT_ADDRESS, publicClient } from '../config.js';
import {
  cancelPending,
  finalizePending,
  initiateRecovery,
  initiateRotation,
  readAccount,
  readRecoveryLockedUntil,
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
  const [lockedUntil, setLockedUntil] = useState<bigint>(0n);
  const [now, setNow] = useState(() => Math.floor(Date.now() / 1000));
  const [newPass, setNewPass] = useState('');
  const [newPublicKey, setNewPublicKey] = useState<Hex | null>(null);
  const [busy, setBusy] = useState(false);
  const [lastTx, setLastTx] = useState<Hex | null>(null);

  const vaultReady = VAULT_ADDRESS.toLowerCase() !== zeroAddress;

  const refresh = useCallback(async () => {
    if (!wallet.address || !vaultReady) return;
    try {
      const [a, lock] = await Promise.all([
        readAccount(publicClient, VAULT_ADDRESS, wallet.address),
        readRecoveryLockedUntil(publicClient, VAULT_ADDRESS, wallet.address),
      ]);
      setAccount(a);
      setLockedUntil(lock);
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
    return (
      <div className="rounded-2xl border border-warn/30 bg-warn/[0.06] p-5 text-sm text-warn">
        Set <code className="code-inline">VITE_VAULT_ADDRESS</code> after deployment.
      </div>
    );
  }

  if (!wallet.address) {
    return (
      <div className="card text-sm leading-relaxed text-mute">
        Connect your EVM wallet to manage rotation. Rotation lives in the header — connect OKX Wallet or MetaMask, then come
        back here.
      </div>
    );
  }

  if (wallet.chainId !== 196) {
    return (
      <div className="rounded-2xl border border-warn/30 bg-warn/[0.06] p-5 text-sm text-warn">
        Switch to X Layer mainnet (chain 196).
      </div>
    );
  }

  const pending = !!account && account.pendingKeyHash !== ZERO;
  const remaining = pending && account ? account.pendingEta - BigInt(now) : 0n;
  const kind = account?.pendingKind === 2 ? 'Recovery' : 'Normal rotation';
  const lockActive = lockedUntil > BigInt(now);
  const lockRemaining = lockActive ? lockedUntil - BigInt(now) : 0n;
  const lockUntilLabel = new Date(Number(lockedUntil) * 1000).toUTCString();
  const registrationReason = !account
    ? 'Reading account…'
    : account.pqKeyHash === ZERO
      ? 'Register a PQ key on the Vault tab first.'
      : pending
        ? 'A key change is already pending. Cancel or finalize it first.'
        : null;
  const recoveryBlockedReason =
    registrationReason ?? (lockActive ? `Recovery is locked for ${formatRemaining(lockRemaining)} (until ${lockUntilLabel}).` : null);

  return (
    <div className="space-y-6">
      <header className="max-w-3xl">
        <p className="eyebrow">Key lifecycle</p>
        <h2 className="mt-2 text-[clamp(1.8rem,4.2vw,2.5rem)] font-semibold leading-[1.02] tracking-[-0.035em] text-bone">
          Key rotation <span className="font-serif font-normal italic text-signal">&amp; recovery</span>
        </h2>
        <p className="mt-3 text-sm leading-relaxed text-mute sm:text-[15px]">
          Normal rotation needs your EVM wallet + current PQ key and waits 48h. Recovery needs only your EVM wallet and waits
          7 days; your current PQ key can cancel either one before finalization.
        </p>
      </header>

      {lockActive && (
        <section
          role="status"
          aria-labelledby="recovery-lock-heading"
          className="rounded-2xl border border-warn/35 bg-warn/[0.06] p-5 sm:p-6"
        >
          <div className="flex items-start gap-3.5">
            <span
              className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-warn/30 bg-warn/[0.08] text-warn"
              aria-hidden="true"
            >
              <Hourglass size={16} />
            </span>
            <div className="min-w-0">
              <p className="eyebrow text-warn">Recovery lockout active</p>
              <h3 id="recovery-lock-heading" className="mt-1.5 text-base font-semibold tracking-[-0.015em] text-bone">
                Recovery is locked for {formatRemaining(lockRemaining)}
              </h3>
              <p className="mt-1.5 max-w-2xl text-xs leading-relaxed text-bone-dim">
                The contract&apos;s{' '}
                <code className="code-inline">recoveryLockedUntil(account)</code> is{' '}
                <time dateTime={new Date(Number(lockedUntil) * 1000).toISOString()} className="font-mono text-bone">
                  {lockUntilLabel}
                </time>
                . A cancelled recovery starts a 7-day cooldown that blocks a new EVM-only recovery. Normal rotation with your
                EVM wallet + current PQ key is still available below.
              </p>
            </div>
          </div>
        </section>
      )}

      {pending && account && (
        <section className="rounded-2xl border border-warn/35 bg-warn/[0.06] p-5 sm:p-6" aria-label="Pending key change">
          <div className="flex flex-col gap-5 xl:flex-row xl:items-center xl:justify-between">
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <Hourglass size={15} className="text-warn" aria-hidden="true" />
                <p className="font-mono text-[10.5px] font-medium uppercase tracking-[0.16em] text-warn">{kind} pending</p>
              </div>
              <p className="mt-3 font-mono text-[clamp(1.35rem,4vw,1.9rem)] font-semibold leading-none tracking-[-0.03em] text-bone">
                Finalize in: <span className="text-warn">{formatRemaining(remaining)}</span>
              </p>
              <p className="mt-3 break-all font-mono text-[11px] text-mute">new key {account.pendingKeyHash}</p>
              <p className="mt-3 max-w-2xl text-xs leading-relaxed text-bone-dim">
                Cancellation is permissionless when signed by the current PQ key. After finalization, lock and import the new
                key backup.
              </p>
            </div>
            <div className="flex shrink-0 flex-col gap-2 sm:flex-row xl:flex-col 2xl:flex-row">
              <button
                type="button"
                disabled={busy || !signer}
                onClick={() => void run('Pending rotation cancelled', () => cancelPending(signer!, wallet.address!))}
                className="btn btn-ghost"
              >
                <Undo2 size={15} aria-hidden="true" /> Cancel with current PQ key
              </button>
              <button
                type="button"
                disabled={busy || !tx || remaining > 0n}
                onClick={() => void run('Rotation finalized', () => finalizePending(tx!, wallet.address!))}
                className="btn btn-warn"
              >
                <Check size={15} aria-hidden="true" /> Finalize
              </button>
            </div>
          </div>
        </section>
      )}

      <div className="grid gap-4 lg:grid-cols-2">
        <section className="card" aria-labelledby="rotation-step-1">
          <div className="flex items-center gap-2.5">
            <span className="step-num" aria-hidden="true">
              01
            </span>
            <h3 id="rotation-step-1" className="text-base font-semibold tracking-[-0.015em] text-bone">
              Create the new PQ key
            </h3>
          </div>
          <p className="mt-2.5 text-xs leading-relaxed text-mute">
            The new key is generated locally and downloaded as an encrypted backup. It is not active until you finalize.
          </p>
          <label htmlFor="new-key-pass" className="mono-label mt-4">
            New key backup passphrase · 10+ characters
          </label>
          <input
            id="new-key-pass"
            value={newPass}
            onChange={(e) => setNewPass(e.target.value)}
            type="password"
            placeholder="New key backup passphrase (10+ chars)"
            autoComplete="new-password"
            className="field mt-1.5"
          />
          <button
            type="button"
            disabled={busy || newPass.length < 10}
            onClick={() => void generateNewKey()}
            className="btn btn-signal mt-3 w-full sm:w-auto"
          >
            <KeyRound size={15} aria-hidden="true" /> Generate + download new key backup
          </button>
          {newPublicKey && (
            <div className="mt-4 rounded-xl border border-ok/25 bg-ok/[0.06] p-3.5 text-xs text-ok">
              <p className="font-medium">New public key ready:</p>
              <p className="mt-1.5 break-all font-mono text-[11px] leading-relaxed text-bone-dim">{newPublicKey}</p>
              <p className="mt-2.5 leading-relaxed text-warn">
                Keep the downloaded backup file and passphrase safe. If you lose both, the new key cannot be recovered.
              </p>
            </div>
          )}
        </section>

        <section className="card" aria-labelledby="rotation-step-2">
          <div className="flex items-center gap-2.5">
            <span className="step-num" aria-hidden="true">
              02
            </span>
            <h3 id="rotation-step-2" className="text-base font-semibold tracking-[-0.015em] text-bone">
              Initiate
            </h3>
          </div>
          <div className="mt-4 space-y-3">
            <div className="rounded-xl border border-line bg-ink-950/50 p-3.5">
              <button
                type="button"
                disabled={busy || !signer || !newPublicKey || !!registrationReason}
                onClick={() => void run('Normal rotation initiated', () => initiateRotation(signer!, hexToBytes(newPublicKey!)))}
                className="btn btn-bone w-full sm:w-auto"
              >
                <RefreshCw size={15} aria-hidden="true" /> Initiate normal rotation (EVM + current PQ key)
              </button>
              <p className="mt-2 text-[11.5px] leading-relaxed text-mute">
                48-hour delay. Current PQ key can cancel before finalization.
              </p>
              {registrationReason && (
                <p className="mt-1.5 flex items-start gap-1.5 text-[11.5px] leading-relaxed text-warn">
                  <Lock size={12} className="mt-0.5 shrink-0" aria-hidden="true" /> {registrationReason}
                </p>
              )}
            </div>
            <div className="rounded-xl border border-warn/25 bg-warn/[0.04] p-3.5">
              <button
                type="button"
                disabled={busy || !tx || !newPublicKey || !!recoveryBlockedReason}
                onClick={() => void run('Recovery initiated', () => initiateRecovery(tx!, hexToBytes(newPublicKey!)))}
                className="btn btn-ghost-warn w-full sm:w-auto"
              >
                Initiate recovery (EVM wallet only)
              </button>
              <p className="mt-2 text-[11.5px] leading-relaxed text-mute">
                7-day delay. Use if the current PQ key is lost. A stolen EVM key can initiate this, but the current PQ key can
                cancel permissionlessly before finalization.
              </p>
              {recoveryBlockedReason && (
                <p role="status" className="mt-1.5 flex items-start gap-1.5 text-[11.5px] leading-relaxed text-warn">
                  <Lock size={12} className="mt-0.5 shrink-0" aria-hidden="true" /> {recoveryBlockedReason}
                </p>
              )}
            </div>
          </div>
        </section>
      </div>

      <section className="rounded-2xl border border-line bg-ink-900/50 p-5 sm:p-6">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
          <div className="min-w-0">
            <p className="mono-label">Current key</p>
            <p className="mt-2 break-all font-mono text-[11.5px] leading-relaxed text-bone-dim">{account?.pqKeyHash ?? '—'}</p>
          </div>
          <dl className="flex flex-wrap gap-x-8 gap-y-3">
            <div>
              <dt className="mono-label">Nonce</dt>
              <dd className="mt-1 font-mono text-sm text-bone">{account?.pqNonce.toString() ?? '—'}</dd>
            </div>
            <div>
              <dt className="mono-label">Last check-in day</dt>
              <dd className="mt-1 font-mono text-sm text-bone">{account?.lastCheckInDay.toString() ?? '—'}</dd>
            </div>
            <div>
              <dt className="mono-label">Streak</dt>
              <dd className="mt-1 font-mono text-sm text-bone">{account?.streak.toString() ?? '—'}</dd>
            </div>
            <div>
              <dt className="mono-label">Recovery lockout</dt>
              <dd className={`mt-1 font-mono text-sm ${lockActive ? 'text-warn' : 'text-bone'}`}>
                {lockedUntil === 0n
                  ? 'none'
                  : lockActive
                    ? `active until ${lockUntilLabel} (${formatRemaining(lockRemaining)} left)`
                    : 'expired'}
              </dd>
            </div>
          </dl>
        </div>
        {lastTx && (
          <p className="mt-4 border-t border-line pt-3 text-xs text-ok">
            Last tx:{' '}
            <a
              className="inline-flex items-center gap-1 font-mono underline decoration-ok/40 underline-offset-4 hover:decoration-ok"
              href={`${EXPLORER}/evm/tx/${lastTx}`}
              target="_blank"
              rel="noreferrer"
            >
              {lastTx.slice(0, 12)}… <ExternalLink size={11} aria-hidden="true" />
            </a>
          </p>
        )}
      </section>
    </div>
  );
}
