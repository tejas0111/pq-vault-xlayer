import { useState } from 'react';
import { toast } from 'sonner';
import { bytesToHex, hexToBytes, keccak256, stringToBytes } from 'viem';
import { useKeyring } from '../keyring/KeyringProvider.js';
import { EXPLORER, USDT_ADDRESS, VAULT_ADDRESS, publicClient } from '../config.js';
import { decodeOutput, encodeVerifyInput, ML_DSA_PRECOMPILE, signDigest, verifyDigest } from '../lib/index.js';

export function SecurityPage() {
  const keyring = useKeyring();
  const [message, setMessage] = useState('pq-vault mainnet verify');
  const [result, setResult] = useState<{ local: boolean; precompile: boolean; digest: string } | null>(null);
  const [busy, setBusy] = useState(false);

  async function verify() {
    if (!keyring.payload) {
      toast.error('Unlock a key first');
      return;
    }
    setBusy(true);
    try {
      const secretKey = hexToBytes(keyring.payload.secretKey);
      const publicKey = hexToBytes(keyring.payload.publicKey);
      const digest = keccak256(stringToBytes(message));
      const signature = signDigest(secretKey, digest);
      const local = verifyDigest(publicKey, digest, signature);
      const call = await publicClient.call({
        to: ML_DSA_PRECOMPILE,
        data: bytesToHex(encodeVerifyInput(publicKey, signature, hexToBytes(digest))),
      });
      const precompile = call.data ? decodeOutput(call.data) : false;
      setResult({ local, precompile, digest });
      toast.success('Verified locally and on X Layer mainnet');
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'Verification failed');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold text-white">Security model</h2>
        <p className="mt-1 text-sm text-slate-400">Two independent factors protect withdrawals. The ML-DSA key is local; the EVM wallet pays gas and sends the transaction.</p>
        <div className="mt-3 flex flex-wrap gap-2 text-xs">
          <a className="rounded-full bg-slate-800 px-3 py-1 text-cyan-300 underline" href={`${EXPLORER}/evm/tx/0xe02ed4b756007a3c7db3e71077e71dd8adf06dc6796c47c6044983332c4a1004`} target="_blank" rel="noreferrer">register tx</a>
          <a className="rounded-full bg-slate-800 px-3 py-1 text-cyan-300 underline" href={`${EXPLORER}/evm/tx/0x726a4a03df2bd3b89f658cd4085d7d4143033af2fe26296dcc333a057f66637e`} target="_blank" rel="noreferrer">ML-DSA check-in tx</a>
          <a className="rounded-full bg-slate-800 px-3 py-1 text-cyan-300 underline" href={`${EXPLORER}/evm/tx/0x0154623d16375d412ed1c970e89f2149980a36a0eeb9063f90cd6315932badf4`} target="_blank" rel="noreferrer">PQ+EVM withdraw tx</a>
          <a className="rounded-full bg-slate-800 px-3 py-1 text-cyan-300 underline" href={`${EXPLORER}/evm/tx/0xe75bb57e669da7c165246713a2cbdf2715cbc65630125ac336dede6e0b037400`} target="_blank" rel="noreferrer">rotation cancel tx</a>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <div className="rounded-2xl border border-slate-800 bg-slate-950/60 p-4">
          <p className="text-xs uppercase tracking-wide text-cyan-400">Withdrawal</p>
          <p className="mt-2 text-sm text-slate-300">Requires <code>msg.sender</code> = bound EVM account and a valid ML-DSA signature over the action digest. A relayer cannot withdraw for you.</p>
        </div>
        <div className="rounded-2xl border border-slate-800 bg-slate-950/60 p-4">
          <p className="text-xs uppercase tracking-wide text-cyan-400">Normal rotation</p>
          <p className="mt-2 text-sm text-slate-300">EVM + current PQ key. 48-hour delay. The current PQ key can cancel before finalization.</p>
        </div>
        <div className="rounded-2xl border border-slate-800 bg-slate-950/60 p-4">
          <p className="text-xs uppercase tracking-wide text-cyan-400">Recovery</p>
          <p className="mt-2 text-sm text-slate-300">EVM wallet alone initiates; 7-day delay. The current PQ key can cancel permissionlessly before finalization. After a recovery cancel, recovery is locked for 7 days to prevent grief-loop re-arming.</p>
        </div>
      </div>

      <div className="rounded-2xl border border-slate-800 bg-slate-950/60 p-5">
        <h3 className="font-medium text-white">Verify a signature on mainnet</h3>
        <p className="mt-1 text-xs text-slate-400">Signs in your browser, checks locally, then calls the X Layer ML-DSA-65 precompile.</p>
        <input value={message} onChange={(e) => setMessage(e.target.value)} className="mt-3 w-full rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-sm outline-none focus:border-cyan-400" />
        <button disabled={busy || !keyring.payload} onClick={() => void verify()} className="mt-3 rounded-xl bg-cyan-400 px-4 py-2 text-sm font-semibold text-slate-950 disabled:opacity-40">Verify on mainnet</button>
        {result && (
          <div className="mt-4 rounded-xl border border-slate-800 bg-slate-900/60 p-3 text-xs">
            <p className="break-all font-mono text-slate-400">digest {result.digest}</p>
            <div className="mt-2 flex flex-wrap gap-2">
              <span className={`rounded-full px-3 py-1 ${result.local ? 'bg-emerald-500/10 text-emerald-300' : 'bg-rose-500/10 text-rose-300'}`}>local: {String(result.local)}</span>
              <span className={`rounded-full px-3 py-1 ${result.precompile ? 'bg-emerald-500/10 text-emerald-300' : 'bg-rose-500/10 text-rose-300'}`}>precompile: {String(result.precompile)}</span>
            </div>
          </div>
        )}
      </div>

      <div className="rounded-2xl border border-slate-800 bg-slate-950/60 p-5 text-xs text-slate-400">
        <p className="font-medium text-slate-200">Addresses & parameters</p>
        <dl className="mt-2 grid gap-1">
          <div className="flex flex-wrap justify-between gap-2"><dt>Vault</dt><dd className="break-all font-mono"><a className="underline" href={`${EXPLORER}/evm/address/${VAULT_ADDRESS}`} target="_blank" rel="noreferrer">{VAULT_ADDRESS}</a></dd></div>
          <div className="flex flex-wrap justify-between gap-2"><dt>USDT</dt><dd className="break-all font-mono">{USDT_ADDRESS}</dd></div>
          <div className="flex flex-wrap justify-between gap-2"><dt>ML-DSA-65 precompile</dt><dd className="break-all font-mono">{ML_DSA_PRECOMPILE}</dd></div>
          <div className="flex flex-wrap justify-between gap-2"><dt>Caps</dt><dd>20 OKB / 20,000 USDT</dd></div>
          <div className="flex flex-wrap justify-between gap-2"><dt>Withdrawal fee</dt><dd>0.25%</dd></div>
          <div className="flex flex-wrap justify-between gap-2"><dt>Delays</dt><dd>48h rotation / 7d recovery</dd></div>
        </dl>
      </div>

      <div className="rounded-2xl border border-rose-500/30 bg-rose-500/5 p-5 text-sm text-rose-200">
        <p className="font-medium">Explicit limitations</p>
        <ul className="mt-2 list-disc space-y-1 pl-5 text-xs">
          <li>Not audited. Beta TVL caps are hard and immutable for a reason. Use small amounts.</li>
          <li>No yield in v1. This is a security vault, not an investment product.</li>
          <li>If the EVM key is lost, funds are frozen in v1. There is no EVM-owner recovery.</li>
          <li>If both EVM and PQ keys are stolen, funds can be withdrawn. No contract can stop that.</li>
          <li>A stolen EVM key can initiate recovery, but the current PQ key can cancel within 7 days.</li>
          <li>USDT issuer risk, X Layer network/RPC risk, browser key-management risk.</li>
        </ul>
      </div>
    </div>
  );
}
