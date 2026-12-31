import { useState } from 'react';
import { toast } from 'sonner';
import { bytesToHex, hexToBytes, keccak256, stringToBytes } from 'viem';
import { ArrowUpRight, Clock, Fingerprint, LoaderCircle, RotateCcw, ShieldCheck, TriangleAlert } from 'lucide-react';
import { useKeyring } from '../keyring/KeyringProvider.js';
import { EXPLORER, USDT_ADDRESS, VAULT_ADDRESS, publicClient } from '../config.js';
import { decodeOutput, encodeVerifyInput, ML_DSA_PRECOMPILE, signDigest, verifyDigest } from '../lib/index.js';

const PROOF_TXS = [
  { label: 'deploy', href: `${EXPLORER}/evm/tx/0x5c0a6824697d528137d79cae3dc5da946a00aff53b6140512935e1d2d3a7a72e` },
  { label: 'register', href: `${EXPLORER}/evm/tx/0xcda38e2ddc2c0d06ada10dce7d0ac3ef6fe86c8d229b3e11b74de962431af421` },
  { label: 'deposit', href: `${EXPLORER}/evm/tx/0x0ecf2bc50fa87aa848e214763b21d5f8dd7fee05e9c7c7ae96e9f72c443b2ad7` },
  { label: 'ML-DSA check-in', href: `${EXPLORER}/evm/tx/0xb37b8af2119554157e50a21cf63b2aea2ba419fa0cd355f719a40e6a01dcbf6c` },
  { label: 'PQ+EVM withdraw', href: `${EXPLORER}/evm/tx/0x4bef2f9690e9b6ce408689494bb48e568e2e62be8d33cf76ade3c2c11162ff44` },
  { label: 'rotation init', href: `${EXPLORER}/evm/tx/0xfb51c243f4e35fee8a3e49db3d5c5bd33cc4363aa92d0da857b428ec1e579a7c` },
  { label: 'rotation cancel', href: `${EXPLORER}/evm/tx/0x949661a6b964e28257e732af166dc4365f5f7011935531b40fa451fb8a1e3cd8` },
  { label: 'recovery init', href: `${EXPLORER}/evm/tx/0x6ff9b024ddf27522c46ee9e142a598c125102a4c911970b871426aadb1db2188` },
  { label: 'recovery cancel', href: `${EXPLORER}/evm/tx/0xc20b20bf6622c49d05fbddb6ba588ea9d27765d2c8c0dd2724f93218e12a7ee2` },
] as const;

export function SecurityPage() {
  const keyring = useKeyring();
  const [message, setMessage] = useState('pq-vault mainnet verify');
  const [result, setResult] = useState<{
    local: boolean;
    precompile: boolean;
    digest: string;
    precompileNote: string | null;
  } | null>(null);
  const [busy, setBusy] = useState(false);

  async function verify() {
    if (!keyring.payload) {
      toast.error('Unlock a key first');
      return;
    }
    setBusy(true);
    setResult(null);
    try {
      const secretKey = hexToBytes(keyring.payload.secretKey);
      const publicKey = hexToBytes(keyring.payload.publicKey);
      const digest = keccak256(stringToBytes(message));
      const signature = signDigest(secretKey, digest);
      const local = verifyDigest(publicKey, digest, signature);

      let precompile = false;
      let precompileNote: string | null = null;
      try {
        const call = await publicClient.call({
          to: ML_DSA_PRECOMPILE,
          data: bytesToHex(encodeVerifyInput(publicKey, signature, hexToBytes(digest))),
        });
        if (call.data && call.data !== '0x') {
          precompile = decodeOutput(call.data);
        } else {
          precompileNote = 'precompile returned empty output';
        }
      } catch (e) {
        precompileNote = e instanceof Error ? e.message : 'precompile call failed';
      }

      setResult({ local, precompile, digest, precompileNote });
      if (local && precompile) {
        toast.success('Verified locally and on X Layer mainnet');
      } else if (!local && !precompile) {
        toast.error('Verification failed: signature invalid locally and on the X Layer precompile');
      } else if (!local) {
        toast.error('Verification failed: the local check rejected this signature');
      } else {
        toast.error(`Verification failed on the X Layer precompile: ${precompileNote ?? 'returned invalid'}`);
      }
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'Verification failed');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-6">
      <header className="max-w-3xl">
        <p className="eyebrow">Threat model</p>
        <h2 className="mt-2 text-[clamp(1.8rem,4.2vw,2.5rem)] font-semibold leading-[1.02] tracking-[-0.035em] text-bone">
          Security <span className="font-serif font-normal italic text-signal">model</span>
        </h2>
        <p className="mt-3 text-sm leading-relaxed text-mute sm:text-[15px]">
          Two independent factors protect withdrawals. The ML-DSA key is local; the EVM wallet pays gas and sends the
          transaction.
        </p>
        <div className="mt-5 flex flex-wrap items-center gap-2">
          <span className="mono-label mr-1">Real mainnet txs</span>
          {PROOF_TXS.map((tx) => (
            <a key={tx.label} className="proof-chip" href={tx.href} target="_blank" rel="noreferrer">
              {tx.label} <ArrowUpRight size={12} className="shrink-0 opacity-70" aria-hidden="true" />
            </a>
          ))}
        </div>
      </header>

      <div className="grid gap-4 md:grid-cols-3">
        <article className="card">
          <div className="flex items-center justify-between gap-3">
            <p className="eyebrow text-signal">Withdrawal</p>
            <span
              className="flex h-8 w-8 items-center justify-center rounded-lg border border-line-strong bg-ink-800 text-bone-dim"
              aria-hidden="true"
            >
              <ShieldCheck size={15} />
            </span>
          </div>
          <p className="mt-3 text-sm leading-relaxed text-bone-dim">
            Requires <code className="code-inline">msg.sender</code> = bound EVM account and a valid ML-DSA signature over the
            action digest. A relayer cannot withdraw for you.
          </p>
        </article>

        <article className="card">
          <div className="flex items-center justify-between gap-3">
            <p className="eyebrow text-bone">Normal rotation</p>
            <span
              className="flex h-8 w-8 items-center justify-center rounded-lg border border-line-strong bg-ink-800 text-bone-dim"
              aria-hidden="true"
            >
              <Clock size={15} />
            </span>
          </div>
          <p className="mt-3 text-sm leading-relaxed text-bone-dim">
            EVM + current PQ key. 48-hour delay. The current PQ key can cancel before finalization.
          </p>
        </article>

        <article className="card">
          <div className="flex items-center justify-between gap-3">
            <p className="eyebrow text-warn">Recovery</p>
            <span
              className="flex h-8 w-8 items-center justify-center rounded-lg border border-warn/30 bg-warn/[0.07] text-warn"
              aria-hidden="true"
            >
              <RotateCcw size={15} />
            </span>
          </div>
          <p className="mt-3 text-sm leading-relaxed text-bone-dim">
            EVM wallet alone initiates; 7-day delay. The current PQ key can cancel permissionlessly before finalization. After
            a recovery cancel, recovery is locked for 7 days to prevent grief-loop re-arming.
          </p>
        </article>
      </div>

      <section className="card" aria-labelledby="verify-heading">
        <div className="grid gap-5 lg:grid-cols-[minmax(0,0.92fr)_minmax(0,1.08fr)] lg:items-start lg:gap-8">
          <div className="min-w-0">
            <p className="eyebrow text-signal">Live check</p>
            <h3 id="verify-heading" className="mt-2 text-lg font-semibold tracking-[-0.015em] text-bone">
              Verify a signature on mainnet
            </h3>
            <p className="mt-1.5 text-xs leading-relaxed text-mute">
              Signs in your browser, checks locally, then calls the X Layer ML-DSA-65 precompile.
            </p>
            <label htmlFor="verify-message" className="mono-label mt-4">
              Message
            </label>
            <input
              id="verify-message"
              value={message}
              onChange={(e) => {
                setMessage(e.target.value);
                setResult(null);
              }}
              className="field mt-1.5 font-mono"
            />
            <button
              type="button"
              disabled={busy || !keyring.payload}
              onClick={() => void verify()}
              className="btn btn-signal mt-3 w-full sm:w-auto"
            >
              {busy ? (
                <LoaderCircle size={15} className="animate-spin" aria-hidden="true" />
              ) : (
                <Fingerprint size={15} aria-hidden="true" />
              )}
              Verify on mainnet
            </button>
            {!keyring.payload && <p className="mt-2 text-xs text-mute">Unlock a key in the Vault tab first.</p>}
          </div>

          <div className="min-w-0 rounded-xl border border-line bg-ink-950/60 p-4">
            <p className="mono-label">Result</p>
            {result ? (
              <>
                <p className="mt-2 break-all font-mono text-[11px] leading-relaxed text-mute">digest {result.digest}</p>
                <div className="mt-3 flex flex-wrap gap-2">
                  <span className={`result-pill ${result.local ? 'is-ok' : 'is-bad'}`}>
                    <span className="h-1.5 w-1.5 rounded-full bg-current" aria-hidden="true" />
                    local: {String(result.local)}
                  </span>
                  <span className={`result-pill ${result.precompile ? 'is-ok' : 'is-bad'}`}>
                    <span className="h-1.5 w-1.5 rounded-full bg-current" aria-hidden="true" />
                    precompile: {String(result.precompile)}
                  </span>
                </div>
                {(!result.local || !result.precompile) && (
                  <p role="alert" className="mt-3 text-xs leading-relaxed text-danger">
                    {result.precompileNote
                      ? `Precompile call problem: ${result.precompileNote}`
                      : 'This signature did not pass both checks, so it would not authorize a vault action.'}
                  </p>
                )}
              </>
            ) : (
              <p className="mt-2 text-xs leading-relaxed text-mute">
                No signature checked yet. Unlock your ML-DSA key and verify a message to see both the local check and the X
                Layer precompile result.
              </p>
            )}
          </div>
        </div>
      </section>

      <section className="card">
        <p className="mono-label">Addresses &amp; parameters</p>
        <dl className="mt-2 grid gap-x-8 sm:grid-cols-2">
          <div className="param-row">
            <dt>Vault</dt>
            <dd className="break-all font-mono">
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
          <div className="param-row">
            <dt>USDT</dt>
            <dd className="break-all font-mono">{USDT_ADDRESS}</dd>
          </div>
          <div className="param-row">
            <dt>ML-DSA-65 precompile</dt>
            <dd className="break-all font-mono">{ML_DSA_PRECOMPILE}</dd>
          </div>
          <div className="param-row">
            <dt>Caps</dt>
            <dd>20 OKB / 20,000 USDT</dd>
          </div>
          <div className="param-row">
            <dt>Withdrawal fee</dt>
            <dd>0.25%</dd>
          </div>
          <div className="param-row">
            <dt>Delays</dt>
            <dd>48h rotation / 7d recovery</dd>
          </div>
        </dl>
      </section>

      <section className="rounded-2xl border border-danger/30 bg-danger/[0.05] p-5 sm:p-6">
        <div className="flex items-center gap-2.5">
          <TriangleAlert size={16} className="shrink-0 text-danger" aria-hidden="true" />
          <h3 className="text-sm font-semibold uppercase tracking-[0.12em] text-danger">Explicit limitations</h3>
        </div>
        <ul className="mt-3 grid list-disc gap-x-8 gap-y-1.5 pl-5 text-xs leading-relaxed text-bone-dim md:grid-cols-2">
          <li>Not audited. Beta TVL caps are hard and immutable for a reason. Use small amounts.</li>
          <li>No yield in v1. This is a security vault, not an investment product.</li>
          <li>If the EVM key is lost, funds are frozen in v2. There is no EVM-owner recovery.</li>
          <li>If both EVM and PQ keys are stolen, funds can be withdrawn. No contract can stop that.</li>
          <li>A stolen EVM key can initiate recovery, but the current PQ key can cancel within 7 days.</li>
          <li>USDT issuer risk, X Layer network/RPC risk, browser key-management risk.</li>
        </ul>
      </section>
    </div>
  );
}
