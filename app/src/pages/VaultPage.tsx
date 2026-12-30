import { useCallback, useEffect, useMemo, useState } from 'react';
import { toast } from 'sonner';
import { bytesToHex, formatEther, formatUnits, hexToBytes, parseEther, parseUnits, zeroAddress, type Hex } from 'viem';
import { useKeyring } from '../keyring/KeyringProvider.js';
import { useEvmWallet } from '../wallet/EvmWalletProvider.js';
import { EXPLORER, USDT_ADDRESS, VAULT_ADDRESS, publicClient } from '../config.js';
import {
  checkIn,
  depositOKB,
  depositUSDT,
  keyFromSeedHex,
  readAccount,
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

function fmtOkb(value: bigint | undefined): string {
  return value === undefined ? '—' : `${Number(formatEther(value)).toLocaleString(undefined, { maximumFractionDigits: 6 })} OKB`;
}
function fmtUsdt(value: bigint | undefined): string {
  return value === undefined ? '—' : `${Number(formatUnits(value, 6)).toLocaleString(undefined, { maximumFractionDigits: 2 })} USDT`;
}
function shortHash(hash: string): string {
  return `${hash.slice(0, 10)}…${hash.slice(-6)}`;
}

function KeyPanel() {
  const wallet = useEvmWallet();
  const keyring = useKeyring();
  const [passphrase, setPassphrase] = useState('');
  const [unlockPass, setUnlockPass] = useState('');
  const [importPass, setImportPass] = useState('');
  const [secretInput, setSecretInput] = useState('');
  const [busy, setBusy] = useState(false);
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

  return (
    <div className="space-y-5 rounded-2xl border border-slate-800 bg-slate-950/60 p-5">
      <div>
        <h2 className="text-lg font-semibold text-white">Your ML-DSA key</h2>
        <p className="mt-1 text-sm text-slate-400">The PQ key stays in this browser, encrypted. It authorizes vault actions; it never holds funds.</p>
      </div>

      {!active && (
        <div>
          <h3 className="font-medium text-white">Create a new key</h3>
          <p className="mt-1 text-xs text-slate-400">Bound to your connected EVM address. Gas is paid by that wallet.</p>
          <input value={passphrase} onChange={(e) => setPassphrase(e.target.value)} type="password" placeholder="Vault passphrase (10+ chars)" className="mt-3 w-full rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-sm outline-none focus:border-cyan-400" />
          <button disabled={busy || !wallet.address || passphrase.length < 10} onClick={() => void run('Key created and encrypted', () => keyring.createVault(wallet.address!, passphrase))} className="mt-3 rounded-xl bg-cyan-400 px-4 py-2 text-sm font-semibold text-slate-950 disabled:opacity-40">Create key</button>
          {!wallet.address && <p className="mt-2 text-xs text-amber-300">Connect your EVM wallet first.</p>}
        </div>
      )}

      {keyring.vaults.length > 0 && (
        <div className="space-y-2">
          <h3 className="font-medium text-white">Saved keys</h3>
          {keyring.vaults.map((vault) => (
            <div key={`${vault.boundAddress}:${vault.fingerprint}`} className="rounded-xl border border-slate-800 bg-slate-900/60 p-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="font-mono text-xs text-slate-300">{vault.boundAddress}</p>
                  <p className="mt-1 text-xs text-slate-500">Fingerprint {vault.fingerprint.slice(0, 10)}…{vault.fingerprint.slice(-8)}</p>
                </div>
                <span className={`rounded-full px-2 py-1 text-xs ${active?.fingerprint === vault.fingerprint ? 'bg-emerald-500/10 text-emerald-300' : 'bg-slate-800 text-slate-400'}`}>{active?.fingerprint === vault.fingerprint ? 'Unlocked' : 'Locked'}</span>
              </div>
              {active?.fingerprint !== vault.fingerprint && (
                <div className="mt-3 flex gap-2">
                  <input value={unlockPass} onChange={(e) => setUnlockPass(e.target.value)} type="password" placeholder="Passphrase" className="min-w-0 flex-1 rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-sm outline-none focus:border-cyan-400" />
                  <button disabled={busy || !unlockPass} onClick={() => void run('Key unlocked', async () => { await keyring.unlock(vault, unlockPass); setUnlockPass(''); })} className="rounded-xl bg-slate-100 px-3 py-2 text-sm font-semibold text-slate-950 disabled:opacity-40">Unlock</button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {payload && (
        <div className="rounded-xl border border-emerald-500/20 bg-emerald-500/5 p-3">
          <p className="text-sm font-medium text-emerald-200">Unlocked</p>
          <p className="mt-1 break-all font-mono text-[11px] text-slate-300">pk {payload.publicKey.slice(0, 34)}…</p>
          <p className="mt-1 break-all font-mono text-[11px] text-slate-400">fp {payload.fingerprint}</p>
          <div className="mt-3 flex flex-wrap gap-2">
            <button onClick={() => keyring.lock()} className="rounded-lg border border-slate-700 px-3 py-1.5 text-xs text-slate-200">Lock</button>
            <button onClick={() => {
              if (!active) return;
              const blob = new Blob([keyring.exportBackup(active)], { type: 'application/json' });
              const url = URL.createObjectURL(blob);
              const a = document.createElement('a');
              a.href = url;
              a.download = `pq-vault-key-${active.fingerprint.slice(0, 8)}.json`;
              a.click();
              URL.revokeObjectURL(url);
            }} className="rounded-lg bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-950">Download backup</button>
            <button onClick={() => { if (active) void run('Key removed', () => keyring.deleteVault(active)); }} className="rounded-lg border border-rose-500/40 px-3 py-1.5 text-xs text-rose-200">Remove</button>
          </div>
        </div>
      )}

      <div className="flex flex-wrap gap-2">
        <label className="cursor-pointer rounded-xl border border-slate-700 px-3 py-2 text-sm text-slate-200 hover:bg-slate-800">
          Import backup
          <input type="file" accept="application/json" className="hidden" onChange={(e) => {
            const file = e.target.files?.[0];
            if (!file) return;
            void run('Backup imported', async () => {
              const parsed = JSON.parse(await file.text()) as VaultFile;
              await keyring.importBackup(parsed, importPass);
              setImportPass('');
            });
          }} />
        </label>
        <input value={importPass} onChange={(e) => setImportPass(e.target.value)} type="password" placeholder="Backup passphrase" className="w-44 rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-sm outline-none focus:border-cyan-400" />
      </div>

      <div className="rounded-xl border border-slate-800 bg-slate-900/40 p-3">
        <p className="text-xs text-slate-400">Import a 32-byte seed or 4032-byte secret key in hex.</p>
        <input value={secretInput} onChange={(e) => setSecretInput(e.target.value)} placeholder="0x…" className="mt-2 w-full rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 font-mono text-xs outline-none focus:border-cyan-400" />
        <input value={passphrase} onChange={(e) => setPassphrase(e.target.value)} type="password" placeholder="New vault passphrase (10+ chars)" className="mt-2 w-full rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-sm outline-none focus:border-cyan-400" />
        <button disabled={busy || !wallet.address || !secretInput || passphrase.length < 10} onClick={() => void run('Key imported', async () => {
          const bytes = hexToBytes(secretInput.trim() as Hex);
          if (bytes.length === 32) {
            const pair = keyFromSeedHex(secretInput.trim() as Hex);
            await keyring.importSecretKey(bytesToHex(pair.secretKey), wallet.address!, passphrase);
          } else {
            await keyring.importSecretKey(secretInput.trim() as Hex, wallet.address!, passphrase);
          }
          setSecretInput('');
        })} className="mt-2 rounded-xl border border-slate-700 px-3 py-2 text-sm text-slate-200 disabled:opacity-40">Import key</button>
      </div>
    </div>
  );
}

export function VaultPage() {
  const wallet = useEvmWallet();
  const keyring = useKeyring();
  const [account, setAccount] = useState<VaultAccount | null>(null);
  const [meta, setMeta] = useState<VaultMeta | null>(null);
  const [sbtBalance, setSbtBalance] = useState<bigint>(0n);
  const [busy, setBusy] = useState(false);
  const [lastTx, setLastTx] = useState<Hex | null>(null);
  const [okbAmount, setOkbAmount] = useState('');
  const [usdtAmount, setUsdtAmount] = useState('');
  const [withdrawOkbAmount, setWithdrawOkbAmount] = useState('');
  const [withdrawUsdtAmount, setWithdrawUsdtAmount] = useState('');

  const vaultReady = VAULT_ADDRESS.toLowerCase() !== zeroAddress;

  const refresh = useCallback(async () => {
    if (!wallet.address || !vaultReady) return;
    try {
      const [a, m, s] = await Promise.all([
        readAccount(publicClient, VAULT_ADDRESS, wallet.address),
        readVaultMeta(publicClient, VAULT_ADDRESS),
        readSbtBalance(publicClient, VAULT_ADDRESS, wallet.address),
      ]);
      setAccount(a);
      setMeta(m);
      setSbtBalance(s);
    } catch (e) {
      console.error(e);
    }
  }, [wallet.address, vaultReady]);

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
  const hasOtherKey = !!account && account.pqKeyHash !== ZERO && !registered;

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
      <div className="rounded-2xl border border-amber-500/30 bg-amber-500/5 p-5 text-sm text-amber-200">
        No vault address configured. Deploy <code>PQVault</code> and set <code>VITE_VAULT_ADDRESS</code> in <code>app/.env</code>, then restart the dev server.
      </div>
    );
  }

  const okbFee = (() => { try { return withdrawOkbAmount ? (parseEther(withdrawOkbAmount) * 25n) / 10_000n : 0n; } catch { return 0n; } })();
  const usdtFee = (() => { try { return withdrawUsdtAmount ? (parseUnits(withdrawUsdtAmount, 6) * 25n) / 10_000n : 0n; } catch { return 0n; } })();
  const okbNet = (() => { try { return withdrawOkbAmount ? parseEther(withdrawOkbAmount) - okbFee : 0n; } catch { return 0n; } })();
  const usdtNet = (() => { try { return withdrawUsdtAmount ? parseUnits(withdrawUsdtAmount, 6) - usdtFee : 0n; } catch { return 0n; } })();

  return (
    <div className="grid gap-6 lg:grid-cols-[0.95fr_1.05fr]">
      <KeyPanel />

      <div className="space-y-5">
        <div className="rounded-2xl border border-cyan-500/20 bg-cyan-500/5 p-4 text-sm text-slate-200">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-emerald-500/10 px-2 py-1 text-xs font-semibold text-emerald-300">Live on X Layer mainnet</span>
            <a className="text-xs text-cyan-300 underline" href={`${EXPLORER}/evm/address/${VAULT_ADDRESS}`} target="_blank" rel="noreferrer">Vault contract</a>
            <a className="text-xs text-cyan-300 underline" href="https://sourcify.dev/server/v2/contract/196/0xFeCd2982812F51cAbAfE06c26139a4Bf853A4f4A" target="_blank" rel="noreferrer">Sourcify verified</a>
          </div>
          <p className="mt-2 text-xs text-slate-400">ML-DSA-65 precompile <code className="text-slate-300">0x786C617965720000000000000000000000000100</code> · 0.25% fee · 20 OKB / 20,000 USDT caps · SBT + daily PQ check-in</p>
        </div>
        {!wallet.address && <div className="rounded-2xl border border-slate-800 bg-slate-950/60 p-5 text-sm text-slate-400">Connect OKX Wallet or MetaMask to open your vault.</div>}
        {wallet.address && wallet.chainId !== 196 && (
          <div className="rounded-2xl border border-amber-500/30 bg-amber-500/5 p-4 text-sm text-amber-200">
            Wrong chain. <button onClick={() => void wallet.switchToXLayer()} className="underline">Switch to X Layer (196)</button>.
          </div>
        )}
        {wallet.address && wallet.chainId === 196 && (
          <>
            <div className="rounded-2xl border border-slate-800 bg-slate-950/60 p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h2 className="text-lg font-semibold text-white">Vault account</h2>
                  <p className="mt-1 font-mono text-xs text-slate-400">{wallet.address}</p>
                </div>
                {sbtBalance > 0n && <span className="rounded-full bg-violet-500/10 px-3 py-1 text-xs font-medium text-violet-200">PQ Saver SBT minted</span>}
              </div>
              {!payload && <p className="mt-3 text-sm text-amber-300">Create or unlock a PQ key on the left first.</p>}
              {payload && !account && <p className="mt-3 text-sm text-slate-400">Loading account…</p>}
              {payload && account && account.pqKeyHash === ZERO && (
                <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-amber-500/30 bg-amber-500/5 p-3">
                  <p className="text-sm text-amber-200">Register this ML-DSA key to the vault. You must register before depositing.</p>
                  <button disabled={busy || !signer} onClick={() => void run('Key registered on vault', () => registerKey(signer!))} className="rounded-xl bg-amber-400 px-4 py-2 text-sm font-semibold text-slate-950 disabled:opacity-40">Register key</button>
                </div>
              )}
              {hasOtherKey && <p className="mt-3 text-sm text-rose-300">This EVM account is bound to a different PQ key. Import the original key backup to use it.</p>}
              {registered && account && meta && (
                <>
                  <div className="mt-4 grid gap-3 sm:grid-cols-2">
                    <div className="rounded-xl bg-slate-900/70 p-3">
                      <p className="text-xs uppercase tracking-wide text-slate-500">OKB balance</p>
                      <p className="mt-1 text-lg font-semibold text-white">{fmtOkb(account.okbBalance)}</p>
                    </div>
                    <div className="rounded-xl bg-slate-900/70 p-3">
                      <p className="text-xs uppercase tracking-wide text-slate-500">USDT balance</p>
                      <p className="mt-1 text-lg font-semibold text-white">{fmtUsdt(account.usdtBalance)}</p>
                    </div>
                  </div>
                  <div className="mt-3 flex flex-wrap gap-2 text-xs text-slate-300">
                    <span className="rounded-full bg-slate-800 px-3 py-1">Vault TVL: {fmtOkb(meta.totalOkb)} + {fmtUsdt(meta.totalUsdt)}</span>
                    <span className="rounded-full bg-slate-800 px-3 py-1">Caps: 20 OKB + 20,000 USDT</span>
                    <span className="rounded-full bg-slate-800 px-3 py-1">Points: {account.points.toString()} · streak {account.streak.toString()}</span>
                  </div>
                  <div className="mt-4 flex flex-wrap items-center gap-2">
                    <button disabled={busy || !signer} onClick={() => void run('Daily check-in recorded', () => checkIn(signer!))} className="rounded-xl bg-violet-400 px-4 py-2 text-sm font-semibold text-slate-950 disabled:opacity-40">Daily ML-DSA check-in</button>
                    <span className="text-xs text-slate-500">One check-in per UTC day. Mints PQ Saver SBT on first deposit.</span>
                  </div>
                </>
              )}
            </div>

            {registered && account && (
              <>
                <div className="rounded-2xl border border-slate-800 bg-slate-950/60 p-5">
                  <h3 className="font-medium text-white">Deposit</h3>
                  <div className="mt-3 grid gap-3 sm:grid-cols-2">
                    <div>
                      <label className="text-xs text-slate-400">OKB</label>
                      <div className="mt-1 flex gap-2">
                        <input value={okbAmount} onChange={(e) => setOkbAmount(e.target.value)} placeholder="0.1" className="min-w-0 flex-1 rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-sm outline-none focus:border-cyan-400" />
                        <button disabled={busy || !signer || !okbAmount} onClick={() => { try { const parsed = parseEther(okbAmount); void run('OKB deposited', () => depositOKB(signer!, parsed)); setOkbAmount(''); } catch { toast.error('Enter a valid OKB amount'); } }} className="rounded-xl bg-cyan-400 px-3 py-2 text-sm font-semibold text-slate-950 disabled:opacity-40">Deposit</button>
                      </div>
                    </div>
                    <div>
                      <label className="text-xs text-slate-400">USDT (approve + deposit)</label>
                      <div className="mt-1 flex gap-2">
                        <input value={usdtAmount} onChange={(e) => setUsdtAmount(e.target.value)} placeholder="10" className="min-w-0 flex-1 rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-sm outline-none focus:border-cyan-400" />
                        <button disabled={busy || !signer || !usdtAmount} onClick={() => { try { const parsed = parseUnits(usdtAmount, 6); void run('USDT deposited', () => depositUSDT(signer!, parsed)); setUsdtAmount(''); } catch { toast.error('Enter a valid USDT amount'); } }} className="rounded-xl bg-cyan-400 px-3 py-2 text-sm font-semibold text-slate-950 disabled:opacity-40">Deposit</button>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="rounded-2xl border border-slate-800 bg-slate-950/60 p-5">
                  <h3 className="font-medium text-white">Withdraw — requires EVM wallet + ML-DSA signature</h3>
                  <p className="mt-1 text-xs text-slate-400">0.25% withdrawal fee. A stolen EVM key alone cannot withdraw. Your EVM wallet sends the tx; this browser signs the PQ auth.</p>
                  <div className="mt-3 grid gap-3 sm:grid-cols-2">
                    <div>
                      <label className="text-xs text-slate-400">OKB</label>
                      <div className="mt-1 flex gap-2">
                        <input value={withdrawOkbAmount} onChange={(e) => setWithdrawOkbAmount(e.target.value)} placeholder="0.05" className="min-w-0 flex-1 rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-sm outline-none focus:border-cyan-400" />
                        <button disabled={busy || !signer || !withdrawOkbAmount} onClick={() => { try { const parsed = parseEther(withdrawOkbAmount); void run('OKB withdrawn', () => withdrawOKB(signer!, parsed)); setWithdrawOkbAmount(''); } catch { toast.error('Enter a valid OKB amount'); } }} className="rounded-xl bg-slate-100 px-3 py-2 text-sm font-semibold text-slate-950 disabled:opacity-40">Withdraw</button>
                      </div>
                      {withdrawOkbAmount && <p className="mt-1 text-xs text-slate-500">Fee {fmtOkb(okbFee)} · net {fmtOkb(okbNet >= 0n ? okbNet : 0n)}</p>}
                    </div>
                    <div>
                      <label className="text-xs text-slate-400">USDT</label>
                      <div className="mt-1 flex gap-2">
                        <input value={withdrawUsdtAmount} onChange={(e) => setWithdrawUsdtAmount(e.target.value)} placeholder="10" className="min-w-0 flex-1 rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-sm outline-none focus:border-cyan-400" />
                        <button disabled={busy || !signer || !withdrawUsdtAmount} onClick={() => { try { const parsed = parseUnits(withdrawUsdtAmount, 6); void run('USDT withdrawn', () => withdrawUSDT(signer!, parsed)); setWithdrawUsdtAmount(''); } catch { toast.error('Enter a valid USDT amount'); } }} className="rounded-xl bg-slate-100 px-3 py-2 text-sm font-semibold text-slate-950 disabled:opacity-40">Withdraw</button>
                      </div>
                      {withdrawUsdtAmount && <p className="mt-1 text-xs text-slate-500">Fee {fmtUsdt(usdtFee)} · net {fmtUsdt(usdtNet >= 0n ? usdtNet : 0n)}</p>}
                    </div>
                  </div>
                </div>
              </>
            )}

            {lastTx && (
              <div className="rounded-xl border border-emerald-500/20 bg-emerald-500/5 p-3 text-xs text-emerald-200">
                Last tx: <a className="underline" href={`${EXPLORER}/evm/tx/${lastTx}`} target="_blank" rel="noreferrer">{shortHash(lastTx)}</a>
              </div>
            )}

            <div className="rounded-2xl border border-slate-800 bg-slate-950/60 p-5 text-xs text-slate-400">
              <p className="font-medium text-slate-200">Contract</p>
              <p className="mt-1 break-all font-mono"><a className="underline" href={`${EXPLORER}/evm/address/${VAULT_ADDRESS}`} target="_blank" rel="noreferrer">{VAULT_ADDRESS}</a></p>
              <p className="mt-1 break-all font-mono">USDT {USDT_ADDRESS}</p>
              <p className="mt-2">No admin. No upgrade. Not audited. If you lose the EVM key, funds are frozen in v1.</p>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
