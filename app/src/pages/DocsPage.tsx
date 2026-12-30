import { BookOpen, Coins, ShieldAlert, Terminal } from 'lucide-react';

const STEPS = [
  'Connect OKX Wallet or MetaMask on X Layer mainnet (chain 196).',
  'Create a local ML-DSA-65 key in the Vault tab. It is encrypted with AES-256-GCM + scrypt and stored in this browser.',
  'Register the key on the vault. This costs gas; the EVM wallet sends the transaction and the PQ key signs the registration digest.',
  'Deposit OKB or USDT. The first deposit mints a soulbound PQ Saver SBT. Caps are 20 OKB and 20,000 USDT.',
  'Withdraw with your EVM wallet + PQ key. A 0.25% fee is accrued to the immutable fee recipient.',
  'Check in once per UTC day with your ML-DSA key to build a streak and onchain points.',
  'Normal rotation needs EVM + current PQ key and waits 48 hours. Recovery needs only the EVM wallet and waits 7 days; the current PQ key can cancel either before finalization.',
] as const;

const DISCLOSURES = [
  'Unaudited beta. No admin, no upgrade, no yield. Hard caps limit loss.',
  'Losing the EVM key freezes funds in v1. Losing the PQ key can be recovered with the EVM wallet after 7 days.',
  'Losing both keys means funds can be taken. Never share your passphrase, secret key, or backup file.',
  'PQ Saver SBT and points have no monetary value; they are activity receipts.',
  'No EVM private key or seed phrase is ever requested by this app.',
] as const;

export function DocsPage() {
  return (
    <div className="space-y-6">
      <header className="max-w-3xl">
        <p className="eyebrow">Field manual</p>
        <h2 className="mt-2 text-[clamp(1.8rem,4.2vw,2.5rem)] font-semibold leading-[1.02] tracking-[-0.035em] text-bone">
          How PQ Vault <span className="font-serif font-normal italic text-signal">works</span>
        </h2>
        <p className="mt-3 text-sm leading-relaxed text-mute sm:text-[15px]">
          A capped OKB/USDT savings vault on X Layer mainnet. Withdrawals require the bound EVM wallet and a valid ML-DSA-65
          signature.
        </p>
      </header>

      <section aria-labelledby="docs-steps-heading">
        <div className="mb-3 flex items-center gap-2">
          <BookOpen size={14} className="text-signal" aria-hidden="true" />
          <h3 id="docs-steps-heading" className="text-sm font-semibold tracking-[-0.01em] text-bone">
            Seven steps from wallet to withdrawal
          </h3>
        </div>
        <ol className="steps">
          {STEPS.map((step) => (
            <li key={step}>{step}</li>
          ))}
        </ol>
      </section>

      <section className="overflow-hidden rounded-2xl border border-line bg-ink-900/70">
        <div className="flex items-center justify-between gap-3 border-b border-line px-4 py-3 sm:px-5">
          <div className="flex items-center gap-2">
            <Terminal size={14} className="text-signal" aria-hidden="true" />
            <h3 className="text-sm font-semibold text-bone">Verify locally</h3>
          </div>
          <span className="mono-label">shell</span>
        </div>
        <pre className="overflow-x-auto px-4 py-4 font-mono text-[11.5px] leading-relaxed text-bone-dim sm:px-5">{`# contract tests
forge test -vvv

# app crypto tests
cd app && pnpm vitest run src/lib/mldsa.test.ts src/lib/digest.test.ts src/lib/vault.test.ts

# read an account (replace ADDRESS)
cast call $VITE_VAULT_ADDRESS "accounts(address)(bytes32,bytes32,uint64,uint8,uint256,uint256,uint256,uint64,uint64,uint256)" ADDRESS --rpc-url https://rpc.xlayer.tech`}</pre>
      </section>

      <div className="grid gap-4 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,0.8fr)]">
        <section className="card">
          <div className="flex items-center gap-2">
            <ShieldAlert size={14} className="text-warn" aria-hidden="true" />
            <h3 className="text-sm font-semibold text-bone">Security disclosures</h3>
          </div>
          <ul className="mt-3 list-disc space-y-1.5 pl-5 text-xs leading-relaxed text-mute">
            {DISCLOSURES.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </section>

        <section className="card">
          <div className="flex items-center gap-2">
            <Coins size={14} className="text-signal" aria-hidden="true" />
            <h3 className="text-sm font-semibold text-bone">Business model</h3>
          </div>
          <p className="mt-3 text-xs leading-relaxed text-mute">
            0.25% withdrawal fee to an immutable fee recipient. Future versions can add yield share and white-label vaults. No
            token, no fabricated revenue, no fake activity.
          </p>
          <p className="mt-4 border-t border-line pt-3 font-mono text-[10.5px] uppercase tracking-[0.13em] text-mute">
            Unaudited beta · hard caps · no yield
          </p>
        </section>
      </div>
    </div>
  );
}
