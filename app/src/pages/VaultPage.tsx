import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { toast } from 'sonner';
import { bytesToHex, formatEther, formatUnits, hexToBytes, parseEther, parseUnits, zeroAddress, type Address, type Hex } from 'viem';
import {
  Activity,
  ArrowUpRight,
  BadgeCheck,
  ChevronRight,
  CircleCheck,
  Download,
  ExternalLink,
  Fingerprint,
  KeyRound,
  LoaderCircle,
  Lock,
  LockOpen,
  PenLine,
  RefreshCw,
  ShieldAlert,
  ShieldCheck,
  Terminal,
  Trash2,
  TriangleAlert,
  Upload,
  Wallet,
} from 'lucide-react';
import { useKeyring } from '../keyring/KeyringProvider.js';
import { useEvmWallet } from '../wallet/EvmWalletProvider.js';
import { EXPLORER, USDT_ADDRESS, VAULT_ADDRESS, publicClient } from '../config.js';
import {
  checkIn,
  depositOKB,
  depositUSDT,
  keyFromSeedHex,
  ML_DSA_PRECOMPILE,
  readAccount,
  readRecoveryLockedUntil,
  readSbtBalance,
  readVaultMeta,
  registerKey,
  withdrawOKB,
  withdrawUSDT,
  type VaultAccount,
  type VaultMeta,
  type VaultSigner,
} from '../lib/index.js';
import type { VaultFile } from '../lib/vault.js';

const ZERO = '0x0000000000000000000000000000000000000000000000000000000000000000';
const SOURCIFY_URL = `https://sourcify.dev/server/v2/contract/196/${VAULT_ADDRESS}`;

function fmtOkb(value: bigint | undefined): string {
  return value === undefined ? '—' : `${Number(formatEther(value)).toLocaleString(undefined, { maximumFractionDigits: 6 })} OKB`;
}
function fmtUsdt(value: bigint | undefined): string {
  return value === undefined ? '—' : `${Number(formatUnits(value, 6)).toLocaleString(undefined, { maximumFractionDigits: 2 })} USDT`;
}
function shortHash(hash: string): string {
  return `${hash.slice(0, 10)}…${hash.slice(-6)}`;
}
function shortAddress(address: string): string {
  return `${address.slice(0, 6)}…${address.slice(-4)}`;
}
function briefError(e: unknown): string {
  const message = e instanceof Error ? e.message : typeof e === 'string' ? e : 'Unknown error';
  const first = message.split('\n')[0]?.trim() || 'Unknown error';
  return first.length > 160 ? `${first.slice(0, 160)}…` : first;
}
function formatDuration(seconds: bigint): string {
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
function utcDay(day: bigint | number): string {
  return new Date(Number(day) * 86_400_000).toISOString().slice(0, 10);
}
function utcDateTime(unixSeconds: bigint | number): string {
  return `${new Date(Number(unixSeconds) * 1000).toISOString().slice(0, 16).replace('T', ' ')} UTC`;
}
function pctOf(value: bigint, cap: bigint): number {
  if (cap <= 0n) return 0;
  return Math.min(100, Number((value * 1_000_000n) / cap) / 10_000);
}
function fmtPct(pct: number): string {
  if (pct <= 0) return '0%';
  if (pct < 0.01) return '<0.01%';
  return `${pct.toFixed(2)}%`;
}
function checkInAccountState(account: VaultAccount) {
  const today = Math.floor(Date.now() / 86_400_000);
  return {
    today,
    checkedInToday: Number(account.lastCheckInDay) >= today,
    hasBalance: account.okbBalance + account.usdtBalance > 0n,
  };
}
/** Eligibility for surfaces that know whether the registered key is unlocked (the check-in card, the handler). */
function checkInEligibility(account: VaultAccount, canSign: boolean) {
  const { today, checkedInToday, hasBalance } = checkInAccountState(account);
  if (checkedInToday) {
    return {
      eligible: false,
      checkedInToday,
      reason: `Already checked in today (UTC day ${today}). The next check-in opens after 00:00 UTC.`,
    };
  }
  if (!hasBalance) {
    return {
      eligible: false,
      checkedInToday,
      reason: 'Check-in needs a positive vault balance. Deposit OKB or USDT first.',
    };
  }
  if (!canSign) {
    return { eligible: false, checkedInToday, reason: 'Unlock the registered ML-DSA key to check in.' };
  }
  return { eligible: true, checkedInToday, reason: null };
}
/** Read-only note for the proof panel: account state only, so it never claims the PQ key is unlocked. */
function checkInAccountNote(account: VaultAccount): string {
  const { today, checkedInToday, hasBalance } = checkInAccountState(account);
  if (checkedInToday) return `Already checked in today (UTC day ${today}). The next check-in opens after 00:00 UTC.`;
  if (!hasBalance) return 'Check-in needs a positive vault balance. Deposit OKB or USDT first.';
  return 'Account state allows a check-in today (UTC). Sending it also needs the registered ML-DSA key unlocked in this browser.';
}

/* ------------------------------------------------------------------ */
/* Live proof strip                                                    */
/* ------------------------------------------------------------------ */

function LiveProofStrip({ onNavigate }: { onNavigate?: (tab: 'security' | 'docs') => void }) {
  return (
    <section
      id="proof"
      aria-label="Live proof"
      className="grid scroll-mt-24 grid-cols-2 gap-px overflow-hidden rounded-2xl border border-line bg-line lg:grid-cols-[auto_minmax(0,1fr)_auto_auto_auto]"
    >
      <div className="col-span-2 flex items-center gap-2.5 bg-ink-900 px-4 py-3 lg:col-span-1">
        <span className="live-dot" aria-hidden="true" />
        <div>
          <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-bone">Live on X Layer</p>
          <p className="mt-0.5 font-mono text-[10px] uppercase tracking-[0.12em] text-mute">Mainnet · Chain 196</p>
        </div>
      </div>

      <div className="col-span-2 min-w-0 bg-ink-900 px-4 py-3 lg:col-span-1">
        <p className="mono-label">Vault contract</p>
        <a
          href={`${EXPLORER}/evm/address/${VAULT_ADDRESS}`}
          target="_blank"
          rel="noreferrer"
          className="proof-link mt-1 font-mono text-[11px] font-normal"
        >
          <span className="break-all">{VAULT_ADDRESS}</span>
          <ArrowUpRight size={12} className="shrink-0 text-mute" aria-hidden="true" />
        </a>
      </div>

      <a
        href={SOURCIFY_URL}
        target="_blank"
        rel="noreferrer"
        className="group flex flex-col justify-center bg-ink-900 px-4 py-3 transition-colors hover:bg-ink-850"
      >
        <span className="mono-label">Source</span>
        <span className="proof-link mt-1">
          Sourcify verified
          <ArrowUpRight size={12} className="shrink-0 text-mute transition-colors group-hover:text-signal" aria-hidden="true" />
        </span>
      </a>

      <button
        type="button"
        onClick={() => onNavigate?.('docs')}
        className="group flex flex-col justify-center bg-ink-900 px-4 py-3 text-left transition-colors hover:bg-ink-850"
      >
        <span className="mono-label">Contract tests</span>
        <span className="proof-link mt-1 group-hover:text-signal">
          13/13 tests
          <ChevronRight size={12} className="shrink-0 text-mute transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
        </span>
      </button>

      <a
        href="#onchain-proof"
        className="group col-span-2 flex flex-col justify-center bg-ink-900 px-4 py-3 text-left transition-colors hover:bg-ink-850 lg:col-span-1"
      >
        <span className="mono-label">Onchain proof</span>
        <span className="proof-link mt-1 group-hover:text-signal">
          Live state + real txs
          <ChevronRight size={12} className="shrink-0 text-mute transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
        </span>
      </a>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* ML-DSA key panel (Factor 02)                                        */
/* ------------------------------------------------------------------ */

function KeyPanel() {
  const wallet = useEvmWallet();
  const keyring = useKeyring();
  const [passphrase, setPassphrase] = useState('');
  const [unlockPass, setUnlockPass] = useState('');
  const [importPass, setImportPass] = useState('');
  const [secretInput, setSecretInput] = useState('');
  const [busy, setBusy] = useState(false);
  const [confirmingRemove, setConfirmingRemove] = useState(false);
  async function run(label: string, fn: () => Promise<unknown>) {
    setBusy(true);
    try {
      await fn();
      toast.success(label);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'Action failed');
    } finally {
      setBusy(false);
    }
  }

  const active = keyring.activeVault;
  const payload = keyring.payload;

  useEffect(() => {
    setConfirmingRemove(false);
  }, [active?.fingerprint, payload]);

  return (
    <section className="card" aria-labelledby="pq-key-heading">
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <p className="eyebrow text-signal">Factor 02 · Authorizes</p>
          <h2 id="pq-key-heading" className="mt-2 text-[1.4rem] font-semibold tracking-[-0.025em] text-bone">
            Your ML-DSA key
          </h2>
          <p className="mt-1.5 text-sm leading-relaxed text-mute">
            The PQ key stays in this browser, encrypted. It authorizes vault actions; it never holds funds.
          </p>
        </div>
        <span
          className="hidden h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-signal/30 bg-signal/[0.08] text-signal sm:flex"
          aria-hidden="true"
        >
          <KeyRound size={18} />
        </span>
      </div>

      <ul className="mt-4 flex flex-wrap gap-x-4 gap-y-1.5 border-y border-line py-3 font-mono text-[10px] uppercase tracking-[0.11em] text-mute">
        <li className="flex items-center gap-1.5">
          <Lock size={11} aria-hidden="true" /> AES-256-GCM + scrypt
        </li>
        <li className="flex items-center gap-1.5">
          <Fingerprint size={11} aria-hidden="true" /> ML-DSA-65
        </li>
        <li className="flex items-center gap-1.5">
          <ShieldCheck size={11} aria-hidden="true" /> Never holds funds
        </li>
      </ul>

      {!active && (
        <div className="mt-5 rounded-xl border border-line bg-ink-950/60 p-4">
          <h3 className="text-sm font-semibold text-bone">Create a new key</h3>
          <p className="mt-1 text-xs leading-relaxed text-mute">Bound to your connected EVM address. Gas is paid by that wallet.</p>
          <label htmlFor="create-passphrase" className="mono-label mt-4">
            Vault passphrase · 10+ characters
          </label>
          <input
            id="create-passphrase"
            value={passphrase}
            onChange={(e) => setPassphrase(e.target.value)}
            type="password"
            placeholder="Choose a strong passphrase"
            autoComplete="new-password"
            className="field mt-1.5"
          />
          <button
            type="button"
            disabled={busy || !wallet.address || passphrase.length < 10}
            onClick={() => void run('Key created and encrypted', () => keyring.createVault(wallet.address!, passphrase))}
            className="btn btn-signal mt-3 w-full sm:w-auto"
          >
            <KeyRound size={15} aria-hidden="true" /> Create key
          </button>
          {!wallet.address && (
            <p className="mt-2.5 flex items-center gap-1.5 text-xs text-warn">
              <TriangleAlert size={12} className="shrink-0" aria-hidden="true" /> Connect your EVM wallet first.
            </p>
          )}
        </div>
      )}

      {keyring.vaults.length > 0 && (
        <div className="mt-5">
          <h3 className="mono-label">Saved keys · {keyring.vaults.length}</h3>
          <div className="mt-2 space-y-2">
            {keyring.vaults.map((vault) => {
              const isActive = active?.fingerprint === vault.fingerprint;
              return (
                <div
                  key={`${vault.boundAddress}:${vault.fingerprint}`}
                  className={`rounded-xl border p-3.5 ${isActive ? 'border-signal/30 bg-signal/[0.04]' : 'border-line bg-ink-950/50'}`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="min-w-0">
                      <p className="break-all font-mono text-[11px] text-bone-dim sm:text-xs">{vault.boundAddress}</p>
                      <p className="mt-1 font-mono text-[10.5px] text-mute">
                        Fingerprint {vault.fingerprint.slice(0, 10)}…{vault.fingerprint.slice(-8)}
                      </p>
                    </div>
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.1em] ${
                        isActive ? 'bg-signal text-ink-950' : 'bg-ink-800 text-mute'
                      }`}
                    >
                      {isActive ? <LockOpen size={11} aria-hidden="true" /> : <Lock size={11} aria-hidden="true" />}
                      {isActive ? 'Unlocked' : 'Locked'}
                    </span>
                  </div>
                  {!isActive && (
                    <div className="mt-3 flex gap-2">
                      <label htmlFor={`unlock-${vault.fingerprint}`} className="sr-only">
                        Passphrase for {vault.boundAddress}
                      </label>
                      <input
                        id={`unlock-${vault.fingerprint}`}
                        value={unlockPass}
                        onChange={(e) => setUnlockPass(e.target.value)}
                        type="password"
                        placeholder="Passphrase"
                        autoComplete="off"
                        className="field min-w-0 flex-1"
                      />
                      <button
                        type="button"
                        disabled={busy || !unlockPass}
                        onClick={() =>
                          void run('Key unlocked', async () => {
                            await keyring.unlock(vault, unlockPass);
                            setUnlockPass('');
                          })
                        }
                        className="btn btn-bone btn-sm"
                      >
                        Unlock
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {payload && (
        <div className="mt-5 rounded-xl border border-signal/30 bg-signal/[0.05] p-4">
          <div className="flex flex-wrap items-center gap-2">
            <BadgeCheck size={16} className="text-signal" aria-hidden="true" />
            <p className="text-sm font-semibold text-bone">Unlocked</p>
            <span className="ml-auto font-mono text-[10px] uppercase tracking-[0.12em] text-signal">Ready to sign</span>
          </div>
          <dl className="mt-3 space-y-1.5">
            <div className="flex gap-2">
              <dt className="mono-label w-6 shrink-0 pt-0.5">pk</dt>
              <dd className="min-w-0 break-all font-mono text-[11px] leading-relaxed text-bone-dim">{payload.publicKey.slice(0, 34)}…</dd>
            </div>
            <div className="flex gap-2">
              <dt className="mono-label w-6 shrink-0 pt-0.5">fp</dt>
              <dd className="min-w-0 break-all font-mono text-[11px] leading-relaxed text-mute">{payload.fingerprint}</dd>
            </div>
          </dl>
          <div className="mt-4 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => {
                setConfirmingRemove(false);
                keyring.lock();
              }}
              className="btn btn-ghost btn-sm"
            >
              <Lock size={13} aria-hidden="true" /> Lock
            </button>
            <button
              type="button"
              onClick={() => {
                if (!active) return;
                const blob = new Blob([keyring.exportBackup(active)], { type: 'application/json' });
                const url = URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = `pq-vault-key-${active.fingerprint.slice(0, 8)}.json`;
                a.click();
                URL.revokeObjectURL(url);
              }}
              className="btn btn-bone btn-sm"
            >
              <Download size={13} aria-hidden="true" /> Download backup
            </button>
            <button
              type="button"
              disabled={busy}
              onClick={() => setConfirmingRemove(true)}
              className="btn btn-ghost-danger btn-sm"
            >
              <Trash2 size={13} aria-hidden="true" /> Remove
            </button>
          </div>
          {confirmingRemove && active && (
            <div
              role="alertdialog"
              aria-labelledby="remove-key-heading"
              aria-describedby="remove-key-desc"
              className="mt-3 rounded-xl border border-danger/35 bg-danger/[0.07] p-3.5"
            >
              <p id="remove-key-heading" className="flex items-center gap-2 text-sm font-semibold text-danger">
                <TriangleAlert size={14} className="shrink-0" aria-hidden="true" /> Remove this key from this browser?
              </p>
              <p id="remove-key-desc" className="mt-1.5 text-xs leading-relaxed text-bone-dim">
                This deletes the encrypted key file for {shortAddress(active.boundAddress)} from this browser. If you have not
                saved the backup file and its passphrase, the key is gone for good and you will not be able to withdraw, check
                in or rotate with it. The onchain registration is unchanged.
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                <button type="button" autoFocus onClick={() => setConfirmingRemove(false)} className="btn btn-ghost btn-sm">
                  Cancel, keep key
                </button>
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => {
                    setConfirmingRemove(false);
                    void run('Key removed from this browser', async () => {
                      await keyring.deleteVault(active);
                    });
                  }}
                  className="btn btn-danger btn-sm"
                >
                  <Trash2 size={13} aria-hidden="true" /> Yes, remove key
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      <div className="mt-5 grid gap-2 sm:grid-cols-[auto_minmax(0,1fr)] sm:items-center">
        <label className="btn btn-ghost btn-sm file-btn cursor-pointer">
          <Upload size={13} aria-hidden="true" /> Import backup
          <input
            type="file"
            accept="application/json"
            className="sr-only"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (!file) return;
              void run('Backup imported', async () => {
                const parsed = JSON.parse(await file.text()) as VaultFile;
                await keyring.importBackup(parsed, importPass);
                setImportPass('');
              });
            }}
          />
        </label>
        <label htmlFor="import-backup-pass" className="sr-only">
          Backup passphrase
        </label>
        <input
          id="import-backup-pass"
          value={importPass}
          onChange={(e) => setImportPass(e.target.value)}
          type="password"
          placeholder="Backup passphrase"
          autoComplete="off"
          className="field"
        />
      </div>

      <details className="group mt-4 rounded-xl border border-line bg-ink-950/40">
        <summary className="adv-summary flex cursor-pointer items-center gap-2 px-4 py-3 text-xs font-medium text-bone-dim transition-colors hover:text-bone">
          <Terminal size={13} className="text-mute" aria-hidden="true" />
          Advanced · import a raw secret key
          <ChevronRight size={13} className="ml-auto text-mute transition-transform group-open:rotate-90" aria-hidden="true" />
        </summary>
        <div className="border-t border-line px-4 pb-4 pt-3">
          <p className="text-xs leading-relaxed text-mute">Import a 32-byte seed or 4032-byte secret key in hex.</p>
          <label htmlFor="raw-secret" className="sr-only">
            Secret key hex
          </label>
          <input
            id="raw-secret"
            value={secretInput}
            onChange={(e) => setSecretInput(e.target.value)}
            placeholder="0x…"
            autoComplete="off"
            spellCheck={false}
            className="field field-mono mt-2"
          />
          <label htmlFor="raw-key-pass" className="sr-only">
            New vault passphrase (10+ chars)
          </label>
          <input
            id="raw-key-pass"
            value={passphrase}
            onChange={(e) => setPassphrase(e.target.value)}
            type="password"
            placeholder="New vault passphrase (10+ chars)"
            autoComplete="new-password"
            className="field mt-2"
          />
          <button
            type="button"
            disabled={busy || !wallet.address || !secretInput || passphrase.length < 10}
            onClick={() =>
              void run('Key imported', async () => {
                const bytes = hexToBytes(secretInput.trim() as Hex);
                if (bytes.length === 32) {
                  const pair = keyFromSeedHex(secretInput.trim() as Hex);
                  await keyring.importSecretKey(bytesToHex(pair.secretKey), wallet.address!, passphrase);
                } else {
                  await keyring.importSecretKey(secretInput.trim() as Hex, wallet.address!, passphrase);
                }
                setSecretInput('');
              })
            }
            className="btn btn-ghost btn-sm mt-3"
          >
            Import key
          </button>
        </div>
      </details>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* PQ Saver Passport                                                   */
/* ------------------------------------------------------------------ */

function PassportCard({
  address,
  account,
  sbtBalance,
  busy,
  canSign,
  onCheckIn,
}: {
  address: Address;
  account: VaultAccount;
  sbtBalance: bigint;
  busy: boolean;
  canSign: boolean;
  onCheckIn: () => void;
}) {
  const minted = sbtBalance > 0n;
  const today = Math.floor(Date.now() / 86_400_000);
  const lastDay = Number(account.lastCheckInDay);
  const check = checkInEligibility(account, canSign);
  const checkInText =
    lastDay === 0 ? 'Not yet' : lastDay >= today ? 'Today' : lastDay === today - 1 ? 'Yesterday' : `${today - lastDay} days ago`;
  const keyId = `${account.pqKeyHash.slice(0, 10)}…${account.pqKeyHash.slice(-6)}`;
  const mrzSource = `${address.slice(2)}${account.pqKeyHash.slice(2)}`.toUpperCase().replace(/[^0-9A-F]/g, '');
  const mrz1 = `P<XLY${mrzSource}`.padEnd(36, '<').slice(0, 36);
  const mrz2 = `PQ<MLDSA65<<${account.pqKeyHash.slice(2, 30).toUpperCase()}`.padEnd(36, '<').slice(0, 36);

  return (
    <article className="passport" aria-label="PQ Saver Passport">
      <span className="passport-spine" aria-hidden="true" />
      <div className="pb-0 pl-6 pr-4 pt-4 sm:pl-8 sm:pr-6 sm:pt-5">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="passport-kicker">X Layer · Soulbound</p>
            <h3 className="passport-title mt-2">PQ Saver Passport</h3>
            <p className="passport-chip">{minted ? 'SBT · Minted' : 'SBT · Not minted'}</p>
          </div>
          <div className={`passport-stamp ${minted ? 'is-minted' : 'is-unminted'}`} aria-hidden="true">
            <div className="passport-stamp-ring">
              <ShieldCheck size={14} />
              <span className="passport-stamp-text">{minted ? 'Minted' : 'Unminted'}</span>
              <span className="passport-stamp-sub">Soulbound</span>
            </div>
          </div>
        </div>

        <dl className="passport-fields mt-4">
          <div className="col-span-3">
            <dt>Passport holder</dt>
            <dd className="break-all font-mono text-[11.5px] leading-snug sm:text-xs">{address}</dd>
          </div>
          <div>
            <dt>Points</dt>
            <dd className="passport-num">{account.points.toLocaleString('en-US')}</dd>
          </div>
          <div>
            <dt>Day streak</dt>
            <dd className="passport-num">{account.streak.toLocaleString('en-US')}</dd>
          </div>
          <div>
            <dt>Check-in</dt>
            <dd className="passport-text">{checkInText}</dd>
          </div>
          <div className="col-span-3 flex flex-wrap items-center justify-between gap-x-4 gap-y-1.5 border-t border-paper-ink/15 pt-2.5">
            <div className="min-w-0">
              <dt>Bound ML-DSA key</dt>
              <dd className="font-mono text-[11.5px]">{keyId}</dd>
            </div>
            <div className="text-right">
              <dt>SBT status</dt>
              <dd className="text-[12px] font-semibold">{minted ? 'Soulbound · active' : 'Mint on first deposit'}</dd>
            </div>
          </div>
        </dl>

        <div className="mt-4 border-t border-paper-ink/15 pt-3.5">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
            <div className="min-w-0">
              <p className="text-[13px] font-semibold">Daily ML-DSA check-in</p>
              <p className="mt-0.5 text-[11.5px] leading-snug text-paper-mute">
                One check-in per UTC day. Points and SBT are activity receipts with no monetary value.
              </p>
            </div>
            <button
              type="button"
              disabled={busy || !check.eligible}
              onClick={onCheckIn}
              aria-describedby="checkin-status"
              className="btn btn-ink btn-sm w-full shrink-0 sm:w-auto"
            >
              {check.checkedInToday ? (
                <CircleCheck size={13} aria-hidden="true" />
              ) : (
                <PenLine size={13} aria-hidden="true" />
              )}
              {check.checkedInToday ? 'Checked in today' : 'Daily ML-DSA check-in'}
            </button>
          </div>
          <p
            id="checkin-status"
            role="status"
            className="mt-2.5 flex items-start gap-1.5 text-[11.5px] font-medium leading-snug text-paper-ink"
          >
            {check.eligible ? (
              <CircleCheck size={13} className="mt-px shrink-0" aria-hidden="true" />
            ) : (
              <Lock size={12} className="mt-px shrink-0" aria-hidden="true" />
            )}
            <span>
              {check.eligible
                ? 'Eligible now: one ML-DSA-signed check-in is available today (UTC).'
                : check.reason}
            </span>
          </p>
        </div>

        <p className="passport-mrz mt-4" aria-hidden="true">
          {mrz1}
          <br />
          {mrz2}
        </p>
      </div>
    </article>
  );
}

/* ------------------------------------------------------------------ */
/* Personal vault position                                             */
/* ------------------------------------------------------------------ */

function PositionCard({
  account,
  status,
  lockedUntil,
  now,
}: {
  account: VaultAccount;
  status: 'active' | 'locked' | 'other-key';
  lockedUntil: bigint;
  now: number;
}) {
  const lockActive = lockedUntil > BigInt(now);
  const badge =
    status === 'active'
      ? {
          label: 'Key unlocked · can transact',
          className: 'bg-signal text-ink-950',
          icon: <LockOpen size={11} aria-hidden="true" />,
        }
      : status === 'locked'
        ? {
            label: 'Read-only · PQ key locked',
            className: 'bg-ink-800 text-bone-dim',
            icon: <Lock size={11} aria-hidden="true" />,
          }
        : {
            label: 'Read-only · different key',
            className: 'bg-ink-800 text-bone-dim',
            icon: <Lock size={11} aria-hidden="true" />,
          };

  return (
    <section className="card" aria-labelledby="position-heading">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="eyebrow text-signal">Your account</p>
          <h2 id="position-heading" className="mt-1.5 text-xl font-semibold tracking-[-0.025em] text-bone">
            Your vault balances
          </h2>
          <p className="mt-1 text-xs leading-relaxed text-mute">
            Read from <code className="code-inline">accounts(yourAddress)</code> on X Layer. This is your own position, not the
            vault TVL.
          </p>
        </div>
        <span
          className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.1em] ${badge.className}`}
        >
          {badge.icon}
          {badge.label}
        </span>
      </div>

      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <div className="rounded-xl border border-line bg-ink-950/60 p-4">
          <p className="mono-label">Your OKB in the vault</p>
          <p className="mt-1.5 font-mono text-2xl font-semibold tracking-[-0.03em] text-bone">{fmtOkb(account.okbBalance)}</p>
        </div>
        <div className="rounded-xl border border-line bg-ink-950/60 p-4">
          <p className="mono-label">Your USDT in the vault</p>
          <p className="mt-1.5 font-mono text-2xl font-semibold tracking-[-0.03em] text-bone">{fmtUsdt(account.usdtBalance)}</p>
        </div>
      </div>

      <p className="mt-3 text-xs leading-relaxed text-mute">
        {status === 'active'
          ? 'Deposit and withdraw below act on this account. Withdrawals need both your connected EVM wallet and the unlocked ML-DSA key; the withdrawal fee comes out of the withdrawn amount.'
          : status === 'locked'
            ? 'Balances stay readable onchain while the key is locked. Unlock the registered ML-DSA key in the key panel to withdraw, check in or rotate.'
            : 'This account is bound to a different ML-DSA key. Import the original key backup to withdraw, check in or rotate.'}
      </p>

      <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 border-t border-line pt-3 font-mono text-[10px] uppercase tracking-[0.11em] text-mute">
        <span>
          Registered key <span className="normal-case tracking-normal text-bone-dim">{shortHash(account.pqKeyHash)}</span>
        </span>
        <span>
          Recovery lockout{' '}
          <span className={lockActive ? 'text-warn' : 'text-bone-dim'}>
            {lockActive
              ? `active until ${utcDateTime(lockedUntil)} (${formatDuration(lockedUntil - BigInt(now))} left)`
              : lockedUntil === 0n
                ? 'none'
                : 'expired'}
          </span>
        </span>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Live onchain proof panel                                            */
/* ------------------------------------------------------------------ */

const PROOF_TXS = [
  { label: 'Deploy v2', hash: '0x5c0a6824697d528137d79cae3dc5da946a00aff53b6140512935e1d2d3a7a72e' },
  { label: 'Register PQ key', hash: '0xcda38e2ddc2c0d06ada10dce7d0ac3ef6fe86c8d229b3e11b74de962431af421' },
  { label: 'Deposit OKB', hash: '0x0ecf2bc50fa87aa848e214763b21d5f8dd7fee05e9c7c7ae96e9f72c443b2ad7' },
  { label: 'Check-in (ML-DSA)', hash: '0xb37b8af2119554157e50a21cf63b2aea2ba419fa0cd355f719a40e6a01dcbf6c' },
  { label: 'Withdraw OKB (EVM+PQ)', hash: '0x4bef2f9690e9b6ce408689494bb48e568e2e62be8d33cf76ade3c2c11162ff44' },
  { label: 'Rotation initiated', hash: '0xfb51c243f4e35fee8a3e49db3d5c5bd33cc4363aa92d0da857b428ec1e579a7c' },
  { label: 'Rotation cancelled', hash: '0x949661a6b964e28257e732af166dc4365f5f7011935531b40fa451fb8a1e3cd8' },
  { label: 'Recovery initiated', hash: '0x6ff9b024ddf27522c46ee9e142a598c125102a4c911970b871426aadb1db2188' },
  { label: 'Recovery cancelled', hash: '0xc20b20bf6622c49d05fbddb6ba588ea9d27765d2c8c0dd2724f93218e12a7ee2' },
] as const;

function StatCell({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="min-w-0 bg-ink-900 px-4 py-3.5">
      <dt className="mono-label">{label}</dt>
      <dd className="mt-1.5 min-w-0 text-sm leading-snug text-bone">{children}</dd>
    </div>
  );
}

function LiveOnchainPanel({
  meta,
  metaError,
  updatedAt,
  account,
  accountError,
  lockedUntil,
  walletAddress,
  onRefresh,
}: {
  meta: VaultMeta | null;
  metaError: string | null;
  updatedAt: number | null;
  account: VaultAccount | null;
  accountError: string | null;
  lockedUntil: bigint;
  walletAddress: Address | null;
  onRefresh: () => void;
}) {
  const now = Math.floor(Date.now() / 1000);
  const lockActive = lockedUntil > BigInt(now);
  // This panel is a read-only chain reader and does not know whether the PQ key is unlocked,
  // so it reports account state only and never assumes canSign = true.
  const checkNote = account ? checkInAccountNote(account) : null;
  const okbPct = meta ? pctOf(meta.totalOkb, meta.maxOkb) : 0;
  const usdtPct = meta ? pctOf(meta.totalUsdt, meta.maxUsdt) : 0;

  return (
    <section
      id="onchain-proof"
      aria-labelledby="onchain-proof-heading"
      className="scroll-mt-24 overflow-hidden rounded-2xl border border-line bg-ink-900/60"
    >
      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-4 py-4 sm:px-5">
        <div className="flex items-center gap-2.5">
          <span className="live-dot" aria-hidden="true" />
          <div>
            <h2 id="onchain-proof-heading" className="text-sm font-semibold tracking-[-0.01em] text-bone">
              Live onchain proof
            </h2>
            <p className="mt-0.5 font-mono text-[10px] uppercase tracking-[0.13em] text-mute">
              Read from X Layer mainnet · chain 196 · refreshes every 15s
            </p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-mute" aria-live="polite">
            {updatedAt
              ? `Last read ${new Date(updatedAt).toISOString().slice(11, 19)} UTC`
              : metaError
                ? 'RPC read failed'
                : meta
                  ? 'Read ok'
                  : 'Reading…'}
          </span>
          <button type="button" onClick={onRefresh} className="btn btn-ghost btn-xs" aria-label="Refresh onchain proof">
            <RefreshCw size={12} aria-hidden="true" /> Refresh
          </button>
        </div>
      </header>

      <div className="space-y-4 p-4 sm:p-5">
        {metaError && (
          <p
            role="alert"
            className="flex items-start gap-2 rounded-xl border border-warn/30 bg-warn/[0.06] px-3.5 py-2.5 text-xs leading-relaxed text-warn"
          >
            <TriangleAlert size={13} className="mt-0.5 shrink-0" aria-hidden="true" />
            <span>
              Latest RPC read failed ({metaError}).{' '}
              {meta ? 'Showing the last successful read below.' : 'No values are shown rather than guessing.'}
            </span>
          </p>
        )}

        <div>
          <div className="flex items-center gap-2">
            <Activity size={13} className="text-signal" aria-hidden="true" />
            <p className="mono-label">Vault contract · live read</p>
          </div>
          {meta ? (
            <dl className="mt-2.5 grid gap-px overflow-hidden rounded-xl border border-line bg-line sm:grid-cols-2 lg:grid-cols-4">
              <StatCell label="Total OKB in vault">
                <span className="font-mono text-base font-semibold">{fmtOkb(meta.totalOkb)}</span>
                <span className="mt-1 block font-mono text-[10px] uppercase tracking-[0.1em] text-mute">
                  {fmtPct(okbPct)} of {fmtOkb(meta.maxOkb)} cap
                </span>
                <span className="mt-2 block h-1 w-full overflow-hidden rounded-full bg-ink-700" aria-hidden="true">
                  <span className="block h-full rounded-full bg-signal" style={{ width: `${okbPct}%` }} />
                </span>
              </StatCell>
              <StatCell label="Total USDT in vault">
                <span className="font-mono text-base font-semibold">{fmtUsdt(meta.totalUsdt)}</span>
                <span className="mt-1 block font-mono text-[10px] uppercase tracking-[0.1em] text-mute">
                  {fmtPct(usdtPct)} of {fmtUsdt(meta.maxUsdt)} cap
                </span>
                <span className="mt-2 block h-1 w-full overflow-hidden rounded-full bg-ink-700" aria-hidden="true">
                  <span className="block h-full rounded-full bg-lilac" style={{ width: `${usdtPct}%` }} />
                </span>
              </StatCell>
              <StatCell label="Withdrawal fee">
                <span className="font-mono text-base font-semibold">{Number(meta.feeBps) / 100}%</span>
                <span className="mt-1 block font-mono text-[10px] uppercase tracking-[0.1em] text-mute">
                  FEE_BPS = {meta.feeBps.toString()} onchain
                </span>
                <span className="mt-1 block text-[11.5px] text-mute">Paid to feeRecipient on each withdrawal.</span>
              </StatCell>
              <StatCell label="Accrued fees · unclaimed">
                <span className="block font-mono text-[13px]">{fmtOkb(meta.accruedFeesOkb)}</span>
                <span className="mt-0.5 block font-mono text-[13px]">{fmtUsdt(meta.accruedFeesUsdt)}</span>
                <span className="mt-1 block text-[11.5px] text-mute">Only feeRecipient can claim.</span>
              </StatCell>
              <StatCell label="Fee recipient">
                <a
                  className="inline-flex items-center gap-1 font-mono text-[12px] text-bone-dim underline decoration-line-strong underline-offset-4 transition-colors hover:text-signal"
                  href={`${EXPLORER}/evm/address/${meta.feeRecipient}`}
                  target="_blank"
                  rel="noreferrer"
                >
                  {shortAddress(meta.feeRecipient)} <ExternalLink size={11} aria-hidden="true" />
                </a>
                <span className="mt-1 block text-[11.5px] text-mute">Immutable; no admin can change it.</span>
              </StatCell>
              <StatCell label="PQ Saver SBT">
                <a
                  className="inline-flex items-center gap-1 font-mono text-[12px] text-bone-dim underline decoration-line-strong underline-offset-4 transition-colors hover:text-signal"
                  href={`${EXPLORER}/evm/address/${meta.sbt}`}
                  target="_blank"
                  rel="noreferrer"
                >
                  {shortAddress(meta.sbt)} <ExternalLink size={11} aria-hidden="true" />
                </a>
                <span className="mt-1 block text-[11.5px] text-mute">Soulbound; minted on first deposit.</span>
              </StatCell>
              <StatCell label="Key-change delays">
                <span className="block font-mono text-[13px]">Rotation {Number(meta.rotationDelay / 3600n)}h</span>
                <span className="mt-0.5 block font-mono text-[13px]">Recovery {Number(meta.recoveryDelay / 86400n)}d</span>
                <span className="mt-1 block text-[11.5px] text-mute">ROTATION_DELAY / RECOVERY_DELAY.</span>
              </StatCell>
              <StatCell label="ML-DSA-65 precompile">
                <span className="break-all font-mono text-[12px] text-bone-dim">{ML_DSA_PRECOMPILE}</span>
                <span className="mt-1 block text-[11.5px] text-mute">Verifier for every PQ-gated action.</span>
              </StatCell>
            </dl>
          ) : !metaError ? (
            <p className="mt-2.5 flex items-center gap-2 text-xs text-mute">
              <LoaderCircle size={14} className="animate-spin text-signal" aria-hidden="true" /> Reading vault state from the X
              Layer RPC…
            </p>
          ) : null}
        </div>

        <div className="grid gap-4 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)]">
          <div className="rounded-xl border border-line bg-ink-950/50 p-4">
            <div className="flex items-center gap-2">
              <Wallet size={13} className="text-signal" aria-hidden="true" />
              <p className="mono-label">Your account · live read</p>
            </div>
            {!walletAddress ? (
              <p className="mt-2.5 text-xs leading-relaxed text-mute">
                Connect your wallet to read your own points, streak, last check-in day and recovery lockout straight from the
                contract. Values here are never simulated.
              </p>
            ) : accountError && !account ? (
              <p role="alert" className="mt-2.5 text-xs leading-relaxed text-warn">
                Could not read your account from the RPC ({accountError}). Retrying automatically.
              </p>
            ) : !account ? (
              <p className="mt-2.5 flex items-center gap-2 text-xs text-mute">
                <LoaderCircle size={13} className="animate-spin text-signal" aria-hidden="true" /> Reading account…
              </p>
            ) : (
              <>
                {accountError && (
                  <p role="alert" className="mt-2.5 text-[11.5px] leading-relaxed text-warn">
                    Latest account refresh failed ({accountError}); showing the last successful read.
                  </p>
                )}
                <dl className="mt-3 grid grid-cols-3 gap-3">
                  <div>
                    <dt className="mono-label">Points</dt>
                    <dd className="mt-1 font-mono text-lg font-semibold text-bone">
                      {account.points.toLocaleString('en-US')}
                    </dd>
                  </div>
                  <div>
                    <dt className="mono-label">Streak</dt>
                    <dd className="mt-1 font-mono text-lg font-semibold text-bone">
                      {account.streak.toLocaleString('en-US')}
                    </dd>
                  </div>
                  <div>
                    <dt className="mono-label">Last check-in</dt>
                    <dd className="mt-1 font-mono text-[13px] leading-snug text-bone">
                      {Number(account.lastCheckInDay) === 0 ? 'Never' : `${utcDay(account.lastCheckInDay)} UTC`}
                    </dd>
                  </div>
                </dl>
                <p className="mt-3 text-[11.5px] leading-relaxed text-mute">
                  {account.pqKeyHash === ZERO
                    ? 'No PQ key registered for this address yet. Points, streak and check-in begin after registration.'
                    : checkNote}
                </p>
                <p className="mt-1.5 text-[11.5px] leading-relaxed text-mute">
                  Recovery lockout:{' '}
                  <span className={lockActive ? 'font-medium text-warn' : 'text-bone-dim'}>
                    {lockActive
                      ? `active until ${utcDateTime(lockedUntil)} (${formatDuration(lockedUntil - BigInt(now))} left)`
                      : lockedUntil === 0n
                        ? 'none'
                        : 'expired'}
                  </span>
                </p>
                <p className="mt-2 font-mono text-[10px] uppercase tracking-[0.11em] text-mute">
                  Address {shortAddress(walletAddress)} · points and SBT have no monetary value
                </p>
              </>
            )}
          </div>

          <div className="rounded-xl border border-line bg-ink-950/50 p-4">
            <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
              <div className="flex items-center gap-2">
                <ShieldCheck size={13} className="text-signal" aria-hidden="true" />
                <p className="mono-label">Real mainnet transactions</p>
              </div>
              <span className="font-mono text-[10px] uppercase tracking-[0.1em] text-mute">
                Team smoke tests · not user activity
              </span>
            </div>
            <ul className="mt-2.5 grid gap-x-5 gap-y-1.5 sm:grid-cols-2">
              {PROOF_TXS.map((tx) => (
                <li key={tx.hash} className="flex min-w-0 items-center justify-between gap-2">
                  <span className="truncate text-xs text-bone-dim">{tx.label}</span>
                  <a
                    className="inline-flex shrink-0 items-center gap-1 font-mono text-[10.5px] text-mute underline decoration-line-strong underline-offset-4 transition-colors hover:text-signal"
                    href={`${EXPLORER}/evm/tx/${tx.hash}`}
                    target="_blank"
                    rel="noreferrer"
                    title={tx.hash}
                  >
                    {shortHash(tx.hash)} <ExternalLink size={10} aria-hidden="true" />
                  </a>
                </li>
              ))}
            </ul>
            <p className="mt-3 text-[11px] leading-relaxed text-mute">
              Each link is a real v2 deployment or smoke-test transaction on X Layer mainnet, including the ML-DSA check-in and
              the EVM + PQ withdrawal. They prove the contract works; they are not evidence of organic users. Open any hash in
              the OKX explorer to verify.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Vault page                                                          */
/* ------------------------------------------------------------------ */

interface VaultPageProps {
  onNavigate?: (tab: 'security' | 'docs') => void;
}

export function VaultPage({ onNavigate }: VaultPageProps) {
  const wallet = useEvmWallet();
  const keyring = useKeyring();
  const [account, setAccount] = useState<VaultAccount | null>(null);
  const [meta, setMeta] = useState<VaultMeta | null>(null);
  const [sbtBalance, setSbtBalance] = useState<bigint>(0n);
  const [lockedUntil, setLockedUntil] = useState<bigint>(0n);
  const [metaError, setMetaError] = useState<string | null>(null);
  const [accountError, setAccountError] = useState<string | null>(null);
  const [updatedAt, setUpdatedAt] = useState<number | null>(null);
  const [busy, setBusy] = useState(false);
  const [lastTx, setLastTx] = useState<Hex | null>(null);
  const [okbAmount, setOkbAmount] = useState('');
  const [usdtAmount, setUsdtAmount] = useState('');
  const [withdrawOkbAmount, setWithdrawOkbAmount] = useState('');
  const [withdrawUsdtAmount, setWithdrawUsdtAmount] = useState('');

  const vaultReady = VAULT_ADDRESS.toLowerCase() !== zeroAddress;
  const activeAddressRef = useRef<Address | null>(wallet.address);

  const refreshMeta = useCallback(async () => {
    if (!vaultReady) return;
    try {
      const next = await readVaultMeta(publicClient, VAULT_ADDRESS);
      setMeta(next);
      setMetaError(null);
      setUpdatedAt(Date.now());
    } catch (e) {
      console.error(e);
      setMetaError(briefError(e));
    }
  }, [vaultReady]);

  const refreshAccount = useCallback(async () => {
    const address = wallet.address;
    if (!address || !vaultReady) {
      setAccount(null);
      setSbtBalance(0n);
      setLockedUntil(0n);
      setAccountError(null);
      return;
    }
    try {
      const [a, s, lock] = await Promise.all([
        readAccount(publicClient, VAULT_ADDRESS, address),
        readSbtBalance(publicClient, VAULT_ADDRESS, address),
        readRecoveryLockedUntil(publicClient, VAULT_ADDRESS, address),
      ]);
      if (activeAddressRef.current !== address) return;
      setAccount(a);
      setSbtBalance(s);
      setLockedUntil(lock);
      setAccountError(null);
    } catch (e) {
      console.error(e);
      if (activeAddressRef.current !== address) return;
      setAccountError(briefError(e));
    }
  }, [wallet.address, vaultReady]);

  const refresh = useCallback(async () => {
    await Promise.all([refreshMeta(), refreshAccount()]);
  }, [refreshMeta, refreshAccount]);

  useEffect(() => {
    activeAddressRef.current = wallet.address;
    setAccount(null);
    setSbtBalance(0n);
    setLockedUntil(0n);
    setAccountError(null);
  }, [wallet.address]);

  useEffect(() => {
    void refresh();
    const timer = window.setInterval(() => void refresh(), 15000);
    return () => window.clearInterval(timer);
  }, [refresh]);

  const signer = useMemo<VaultSigner | null>(() => {
    if (!wallet.address || !wallet.walletClient || !keyring.payload || !vaultReady) return null;
    return {
      publicClient,
      walletClient: wallet.walletClient,
      account: wallet.address,
      vault: VAULT_ADDRESS,
      secretKey: hexToBytes(keyring.payload.secretKey),
      publicKey: hexToBytes(keyring.payload.publicKey),
    };
  }, [wallet.address, wallet.walletClient, keyring.payload, vaultReady]);

  const payload = keyring.payload;
  const registered = !!payload && !!account && account.pqKeyHash.toLowerCase() === payload.fingerprint.toLowerCase();
  const hasOtherKey = !!payload && !!account && account.pqKeyHash !== ZERO && !registered;
  const accountRegistered = !!account && account.pqKeyHash !== ZERO;

  async function run(label: string, fn: () => Promise<Hex>): Promise<Hex | null> {
    setBusy(true);
    try {
      const hash = await fn();
      setLastTx(hash);
      toast.success(label);
      await refresh();
      return hash;
    } catch (e) {
      toast.error(briefError(e));
      return null;
    } finally {
      setBusy(false);
    }
  }

  function submitAmount(opts: {
    raw: string;
    parse: (value: string) => bigint;
    clear: (value: string) => void;
    label: string;
    invalid: string;
    max?: { value: bigint; label: string };
    fn: (amount: bigint) => Promise<Hex>;
  }) {
    let parsed: bigint;
    try {
      parsed = opts.parse(opts.raw.trim());
    } catch {
      toast.error(opts.invalid);
      return;
    }
    if (parsed <= 0n) {
      toast.error(opts.invalid);
      return;
    }
    if (opts.max && parsed > opts.max.value) {
      toast.error(`Amount exceeds your vault balance (${opts.max.label}).`);
      return;
    }
    void (async () => {
      const hash = await run(opts.label, () => opts.fn(parsed));
      // Keep the amount in the input on failure so the user can retry or adjust it.
      if (hash) opts.clear('');
    })();
  }

  async function handleCheckIn() {
    if (!signer || !account) return;
    const check = checkInEligibility(account, true);
    if (!check.eligible) {
      toast.error(check.reason ?? 'Check-in is not available right now.');
      return;
    }
    await run('Daily check-in recorded', () => checkIn(signer));
  }

  if (!vaultReady) {
    return (
      <div className="rounded-2xl border border-warn/30 bg-warn/[0.06] p-5 text-sm leading-relaxed text-warn">
        No vault address configured. Deploy <code className="code-inline">PQVault</code> and set{' '}
        <code className="code-inline">VITE_VAULT_ADDRESS</code> in <code className="code-inline">app/.env</code>, then restart the
        dev server.
      </div>
    );
  }

  const now = Math.floor(Date.now() / 1000);
  const feeBps = meta?.feeBps ?? 25n;
  const feeLabel = `${Number(feeBps) / 100}%`;
  const okbFee = (() => {
    try {
      return withdrawOkbAmount ? (parseEther(withdrawOkbAmount) * feeBps) / 10_000n : 0n;
    } catch {
      return 0n;
    }
  })();
  const usdtFee = (() => {
    try {
      return withdrawUsdtAmount ? (parseUnits(withdrawUsdtAmount, 6) * feeBps) / 10_000n : 0n;
    } catch {
      return 0n;
    }
  })();
  const okbNet = (() => {
    try {
      return withdrawOkbAmount ? parseEther(withdrawOkbAmount) - okbFee : 0n;
    } catch {
      return 0n;
    }
  })();
  const usdtNet = (() => {
    try {
      return withdrawUsdtAmount ? parseUnits(withdrawUsdtAmount, 6) - usdtFee : 0n;
    } catch {
      return 0n;
    }
  })();

  return (
    <div id="vault" className="scroll-mt-24 space-y-6">
      <LiveProofStrip onNavigate={onNavigate} />

      <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,0.92fr)_minmax(0,1.08fr)] lg:gap-6">
        <KeyPanel />

        <div className="min-w-0 space-y-5">
          {!wallet.address && (
            <div className="card flex items-start gap-4">
              <span
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-line-strong bg-ink-800 text-bone"
                aria-hidden="true"
              >
                <Wallet size={19} />
              </span>
              <div className="min-w-0">
                <p className="eyebrow">Factor 01 · Sends</p>
                <h2 className="mt-1.5 text-lg font-semibold tracking-[-0.015em] text-bone">Connect your wallet to open the vault</h2>
                <p className="mt-1.5 text-sm leading-relaxed text-mute">
                  Connect OKX Wallet or MetaMask to open your vault. The wallet pays gas and sends transactions; it cannot
                  withdraw without your ML-DSA key.
                </p>
              </div>
            </div>
          )}

          {wallet.address && wallet.chainId !== 196 && (
            <div className="rounded-2xl border border-warn/30 bg-warn/[0.06] p-5 text-sm text-warn">
              <div className="flex flex-wrap items-center gap-3">
                <TriangleAlert size={16} className="shrink-0" aria-hidden="true" />
                <span>Wrong chain. Switch to X Layer mainnet (chain 196) to continue.</span>
                <button type="button" onClick={() => void wallet.switchToXLayer()} className="btn btn-warn btn-sm">
                  Switch to X Layer (196)
                </button>
              </div>
            </div>
          )}

          {wallet.address && wallet.chainId === 196 && (
            <>
              {!payload && (
                <div className="card flex items-start gap-4">
                  <span
                    className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-signal/30 bg-signal/[0.08] text-signal"
                    aria-hidden="true"
                  >
                    <KeyRound size={19} />
                  </span>
                  <div className="min-w-0">
                    <p className="eyebrow text-signal">Step 01 · Unlock</p>
                    <h2 className="mt-1.5 text-lg font-semibold tracking-[-0.015em] text-bone">Unlock your ML-DSA key</h2>
                    <p className="mt-1.5 text-sm leading-relaxed text-mute">
                      Create or unlock a PQ key on the left first. Your wallet is connected on X Layer; the vault account
                      opens once the key is unlocked.
                    </p>
                  </div>
                </div>
              )}

              {payload && !account && (
                <div className="card flex items-center gap-3 text-sm text-mute">
                  <LoaderCircle size={16} className="animate-spin text-signal" aria-hidden="true" /> Loading account…
                </div>
              )}

              {payload && account && account.pqKeyHash === ZERO && (
                <section className="card" aria-labelledby="register-heading">
                  <p className="eyebrow text-signal">Step 02 · Activate</p>
                  <h2 id="register-heading" className="mt-2 text-xl font-semibold tracking-[-0.025em] text-bone">
                    Register this ML-DSA key to the vault
                  </h2>
                  <p className="mt-2 text-sm leading-relaxed text-mute">
                    You must register before depositing. The EVM wallet sends the transaction; your ML-DSA key signs the
                    registration digest.
                  </p>
                  <div className="mt-4 rounded-xl border border-line bg-ink-950/60 p-3.5">
                    <p className="mono-label">Key to bind</p>
                    <p className="mt-1 break-all font-mono text-[11px] leading-relaxed text-bone-dim">{payload.fingerprint}</p>
                  </div>
                  <button
                    type="button"
                    disabled={busy || !signer}
                    onClick={() => void run('Key registered on vault', () => registerKey(signer!))}
                    className="btn btn-signal mt-4 w-full sm:w-auto"
                  >
                    <KeyRound size={15} aria-hidden="true" /> Register key
                  </button>
                </section>
              )}

              {hasOtherKey && (
                <div role="alert" className="rounded-2xl border border-danger/35 bg-danger/[0.07] p-4 text-sm leading-relaxed text-danger">
                  <div className="flex items-start gap-2.5">
                    <ShieldAlert size={16} className="mt-0.5 shrink-0" aria-hidden="true" />
                    <p>This EVM account is bound to a different PQ key. Import the original key backup to use it.</p>
                  </div>
                </div>
              )}

              {accountRegistered && account && !registered && (
                <PositionCard
                  account={account}
                  status={payload ? 'other-key' : 'locked'}
                  lockedUntil={lockedUntil}
                  now={now}
                />
              )}

              {registered && account && (
                <>
                  <PositionCard account={account} status="active" lockedUntil={lockedUntil} now={now} />

                  <PassportCard
                    address={wallet.address}
                    account={account}
                    sbtBalance={sbtBalance}
                    busy={busy}
                    canSign={!!signer}
                    onCheckIn={() => void handleCheckIn()}
                  />

                  <div className="flex flex-wrap items-center gap-x-5 gap-y-2 rounded-xl border border-line bg-ink-900/60 px-4 py-3 font-mono text-[10.5px] uppercase tracking-[0.11em] text-mute">
                    <span>
                      Vault TVL{' '}
                      <span className="ml-1 normal-case tracking-normal text-bone">
                        {fmtOkb(meta?.totalOkb)} + {fmtUsdt(meta?.totalUsdt)}
                      </span>
                    </span>
                    <span className="hidden h-3 w-px bg-line-strong sm:block" aria-hidden="true" />
                    <span>
                      Hard caps{' '}
                      <span className="ml-1 normal-case tracking-normal text-bone">
                        {meta ? fmtOkb(meta.maxOkb) : '20 OKB'} + {meta ? fmtUsdt(meta.maxUsdt) : '20,000 USDT'}
                      </span>
                    </span>
                    <span className="hidden h-3 w-px bg-line-strong sm:block" aria-hidden="true" />
                    <span>
                      Withdrawal fee <span className="ml-1 normal-case tracking-normal text-bone">{feeLabel}</span>
                    </span>
                  </div>

                  <section className="card" aria-labelledby="deposit-heading">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="eyebrow">Fund</p>
                        <h3 id="deposit-heading" className="mt-1.5 text-lg font-semibold tracking-[-0.015em] text-bone">
                          Deposit
                        </h3>
                        <p className="mt-1 text-xs leading-relaxed text-mute">
                          First deposit mints your soulbound PQ Saver Passport. Hard caps apply.
                        </p>
                      </div>
                      <span className="badge-bone">
                        <Wallet size={12} aria-hidden="true" /> EVM wallet sends
                      </span>
                    </div>
                    <div className="mt-4 grid gap-4 sm:grid-cols-2">
                      <div>
                        <label htmlFor="deposit-okb" className="mono-label">
                          OKB amount
                        </label>
                        <div className="mt-1.5 flex gap-2">
                          <input
                            id="deposit-okb"
                            value={okbAmount}
                            onChange={(e) => setOkbAmount(e.target.value)}
                            placeholder="0.1"
                            inputMode="decimal"
                            autoComplete="off"
                            className="field min-w-0 flex-1 font-mono"
                          />
                          <button
                            type="button"
                            aria-label="Deposit OKB"
                            disabled={busy || !signer || !okbAmount}
                            onClick={() =>
                              submitAmount({
                                raw: okbAmount,
                                parse: parseEther,
                                clear: setOkbAmount,
                                label: 'OKB deposited',
                                invalid: 'Enter a valid OKB amount greater than 0',
                                fn: (amount) => depositOKB(signer!, amount),
                              })
                            }
                            className="btn btn-bone"
                          >
                            Deposit
                          </button>
                        </div>
                      </div>
                      <div>
                        <label htmlFor="deposit-usdt" className="mono-label">
                          USDT amount · approve + deposit
                        </label>
                        <div className="mt-1.5 flex gap-2">
                          <input
                            id="deposit-usdt"
                            value={usdtAmount}
                            onChange={(e) => setUsdtAmount(e.target.value)}
                            placeholder="10"
                            inputMode="decimal"
                            autoComplete="off"
                            className="field min-w-0 flex-1 font-mono"
                          />
                          <button
                            type="button"
                            aria-label="Deposit USDT"
                            disabled={busy || !signer || !usdtAmount}
                            onClick={() =>
                              submitAmount({
                                raw: usdtAmount,
                                parse: (value) => parseUnits(value, 6),
                                clear: setUsdtAmount,
                                label: 'USDT deposited',
                                invalid: 'Enter a valid USDT amount greater than 0',
                                fn: (amount) => depositUSDT(signer!, amount),
                              })
                            }
                            className="btn btn-bone"
                          >
                            Deposit
                          </button>
                        </div>
                      </div>
                    </div>
                    {meta && (
                      <p className="mt-3 border-t border-line pt-3 font-mono text-[10.5px] leading-relaxed text-mute">
                        Remaining vault capacity:{' '}
                        <span className="text-bone-dim">
                          {fmtOkb(meta.maxOkb > meta.totalOkb ? meta.maxOkb - meta.totalOkb : 0n)} OKB ·{' '}
                          {fmtUsdt(meta.maxUsdt > meta.totalUsdt ? meta.maxUsdt - meta.totalUsdt : 0n)} USDT
                        </span>{' '}
                        · read live from the contract
                      </p>
                    )}
                  </section>

                  <section className="card" aria-labelledby="withdraw-heading">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="eyebrow text-signal">Withdraw</p>
                        <h3 id="withdraw-heading" className="mt-1.5 text-lg font-semibold tracking-[-0.015em] text-bone">
                          Withdraw
                        </h3>
                        <p className="mt-1 text-xs leading-relaxed text-mute">
                          Requires EVM wallet + ML-DSA signature. {feeLabel} withdrawal fee, taken from the amount. A stolen
                          EVM key alone cannot withdraw. Your EVM wallet sends the tx; this browser signs the PQ auth.
                        </p>
                      </div>
                      <span className="badge-signal">
                        <ShieldCheck size={12} aria-hidden="true" /> 2-factor required
                      </span>
                    </div>
                    <div className="mt-4 grid gap-4 sm:grid-cols-2">
                      <div>
                        <div className="flex items-baseline justify-between gap-2">
                          <label htmlFor="withdraw-okb" className="mono-label">
                            OKB amount
                          </label>
                          <button
                            type="button"
                            disabled={busy || account.okbBalance === 0n}
                            onClick={() => setWithdrawOkbAmount(formatEther(account.okbBalance))}
                            title="Fill your full vault OKB balance"
                            className="font-mono text-[10px] uppercase tracking-[0.1em] text-mute underline decoration-line-strong underline-offset-4 transition-colors hover:text-signal disabled:opacity-45 disabled:no-underline"
                          >
                            Max {fmtOkb(account.okbBalance)}
                          </button>
                        </div>
                        <div className="mt-1.5 flex gap-2">
                          <input
                            id="withdraw-okb"
                            value={withdrawOkbAmount}
                            onChange={(e) => setWithdrawOkbAmount(e.target.value)}
                            placeholder="0.05"
                            inputMode="decimal"
                            autoComplete="off"
                            className="field min-w-0 flex-1 font-mono"
                          />
                          <button
                            type="button"
                            aria-label="Withdraw OKB"
                            disabled={busy || !signer || !withdrawOkbAmount}
                            onClick={() =>
                              submitAmount({
                                raw: withdrawOkbAmount,
                                parse: parseEther,
                                clear: setWithdrawOkbAmount,
                                label: 'OKB withdrawn',
                                invalid: 'Enter a valid OKB amount greater than 0',
                                max: { value: account.okbBalance, label: fmtOkb(account.okbBalance) },
                                fn: (amount) => withdrawOKB(signer!, amount),
                              })
                            }
                            className="btn btn-signal"
                          >
                            Withdraw
                          </button>
                        </div>
                        {withdrawOkbAmount && (
                          <p className="mt-1.5 font-mono text-[10.5px] text-mute">
                            Fee {fmtOkb(okbFee)} · net {fmtOkb(okbNet >= 0n ? okbNet : 0n)}
                          </p>
                        )}
                      </div>
                      <div>
                        <div className="flex items-baseline justify-between gap-2">
                          <label htmlFor="withdraw-usdt" className="mono-label">
                            USDT amount
                          </label>
                          <button
                            type="button"
                            disabled={busy || account.usdtBalance === 0n}
                            onClick={() => setWithdrawUsdtAmount(formatUnits(account.usdtBalance, 6))}
                            title="Fill your full vault USDT balance"
                            className="font-mono text-[10px] uppercase tracking-[0.1em] text-mute underline decoration-line-strong underline-offset-4 transition-colors hover:text-signal disabled:opacity-45 disabled:no-underline"
                          >
                            Max {fmtUsdt(account.usdtBalance)}
                          </button>
                        </div>
                        <div className="mt-1.5 flex gap-2">
                          <input
                            id="withdraw-usdt"
                            value={withdrawUsdtAmount}
                            onChange={(e) => setWithdrawUsdtAmount(e.target.value)}
                            placeholder="10"
                            inputMode="decimal"
                            autoComplete="off"
                            className="field min-w-0 flex-1 font-mono"
                          />
                          <button
                            type="button"
                            aria-label="Withdraw USDT"
                            disabled={busy || !signer || !withdrawUsdtAmount}
                            onClick={() =>
                              submitAmount({
                                raw: withdrawUsdtAmount,
                                parse: (value) => parseUnits(value, 6),
                                clear: setWithdrawUsdtAmount,
                                label: 'USDT withdrawn',
                                invalid: 'Enter a valid USDT amount greater than 0',
                                max: { value: account.usdtBalance, label: fmtUsdt(account.usdtBalance) },
                                fn: (amount) => withdrawUSDT(signer!, amount),
                              })
                            }
                            className="btn btn-signal"
                          >
                            Withdraw
                          </button>
                        </div>
                        {withdrawUsdtAmount && (
                          <p className="mt-1.5 font-mono text-[10.5px] text-mute">
                            Fee {fmtUsdt(usdtFee)} · net {fmtUsdt(usdtNet >= 0n ? usdtNet : 0n)}
                          </p>
                        )}
                      </div>
                    </div>
                  </section>
                </>
              )}

              {lastTx && (
                <div
                  role="status"
                  className="flex flex-wrap items-center gap-2 rounded-xl border border-ok/25 bg-ok/[0.06] px-4 py-3 text-xs text-ok"
                >
                  <CircleCheck size={14} className="shrink-0" aria-hidden="true" />
                  <span>Last tx:</span>
                  <a
                    className="inline-flex items-center gap-1 font-mono underline decoration-ok/40 underline-offset-4 hover:decoration-ok"
                    href={`${EXPLORER}/evm/tx/${lastTx}`}
                    target="_blank"
                    rel="noreferrer"
                  >
                    {shortHash(lastTx)} <ExternalLink size={11} aria-hidden="true" />
                  </a>
                </div>
              )}

              <section className="rounded-2xl border border-line bg-ink-900/40 p-5 text-xs leading-relaxed text-mute">
                <p className="mono-label">Contract &amp; disclosures</p>
                <dl className="mt-3 space-y-2">
                  <div className="flex flex-col gap-0.5 sm:flex-row sm:gap-3">
                    <dt className="w-16 shrink-0 pt-0.5 font-mono text-[10px] uppercase tracking-[0.12em] text-mute">Vault</dt>
                    <dd className="min-w-0 break-all font-mono text-[11px] text-bone-dim">
                      <a
                        className="underline decoration-line-strong underline-offset-4 transition-colors hover:text-signal"
                        href={`${EXPLORER}/evm/address/${VAULT_ADDRESS}`}
                        target="_blank"
                        rel="noreferrer"
                      >
                        {VAULT_ADDRESS}
                      </a>
                    </dd>
                  </div>
                  <div className="flex flex-col gap-0.5 sm:flex-row sm:gap-3">
                    <dt className="w-16 shrink-0 pt-0.5 font-mono text-[10px] uppercase tracking-[0.12em] text-mute">USDT</dt>
                    <dd className="min-w-0 break-all font-mono text-[11px]">{USDT_ADDRESS}</dd>
                  </div>
                </dl>
                <p className="mt-3 border-t border-line pt-3">
                  No admin. No upgrade. Not audited. If you lose the EVM key, funds are frozen in v2.
                </p>
              </section>
            </>
          )}
        </div>
      </div>

      <LiveOnchainPanel
        meta={meta}
        metaError={metaError}
        updatedAt={updatedAt}
        account={account}
        accountError={accountError}
        lockedUntil={lockedUntil}
        walletAddress={wallet.address}
        onRefresh={() => void refresh()}
      />
    </div>
  );
}
