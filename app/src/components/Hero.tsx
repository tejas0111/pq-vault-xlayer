import type { ReactNode } from 'react';
import { ArrowDown, ArrowRight, Cpu, KeyRound, LockKeyhole, ShieldCheck, Wallet } from 'lucide-react';

function GateFactor({
  index,
  icon,
  title,
  body,
  tone,
}: {
  index: string;
  icon: ReactNode;
  title: string;
  body: string;
  tone: 'bone' | 'signal';
}) {
  const signal = tone === 'signal';
  return (
    <div className={`gate-factor ${signal ? 'gate-factor-signal' : ''}`}>
      <div
        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border ${
          signal ? 'border-signal/40 bg-signal/10 text-signal' : 'border-line-strong bg-ink-800 text-bone'
        }`}
        aria-hidden="true"
      >
        {icon}
      </div>
      <div className="min-w-0">
        <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
          <span className="font-mono text-[10px] tracking-[0.16em] text-mute">{index}</span>
          <p className="text-[15px] font-semibold leading-snug tracking-[-0.01em] text-bone">{title}</p>
        </div>
        <p className="mt-1 text-[12.5px] leading-relaxed text-mute">{body}</p>
      </div>
    </div>
  );
}

function WithdrawalGate() {
  return (
    <aside className="gate rise rise-3" aria-label="Withdrawal authorization gate">
      <div className="flex items-center justify-between gap-3 border-b border-line px-5 py-4">
        <div className="flex items-center gap-2.5">
          <span className="flex h-7 w-7 items-center justify-center rounded-md border border-line-strong bg-ink-800 text-bone" aria-hidden="true">
            <LockKeyhole size={13} />
          </span>
          <div>
            <p className="font-mono text-[10px] font-medium uppercase tracking-[0.18em] text-bone">Withdrawal gate</p>
            <p className="font-mono text-[10px] uppercase tracking-[0.12em] text-mute">Two independent factors</p>
          </div>
        </div>
        <span className="rounded-full border border-signal/40 bg-signal/10 px-2.5 py-1 font-mono text-[10px] font-medium uppercase tracking-[0.12em] text-signal">
          2 of 2
        </span>
      </div>

      <div className="p-5">
        <GateFactor
          index="01"
          tone="bone"
          icon={<Wallet size={16} />}
          title="EVM wallet sends"
          body="Bound account pays gas and submits the transaction. msg.sender must match."
        />
        <div className="my-2.5 flex items-center gap-3 pl-5" aria-hidden="true">
          <span className="h-7 w-px bg-line-strong" />
          <span className="rounded-full border border-line-strong bg-ink-950 px-2 py-0.5 font-mono text-[9px] uppercase tracking-[0.18em] text-mute">
            and
          </span>
        </div>
        <GateFactor
          index="02"
          tone="signal"
          icon={<KeyRound size={16} />}
          title="ML-DSA-65 key authorizes"
          body="Encrypted in this browser with AES-256-GCM + scrypt. Signs the action digest; the key never holds funds."
        />
      </div>

      <div className="border-t border-line bg-ink-950/70 px-5 py-4">
        <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 font-mono text-[10px] uppercase tracking-[0.14em]">
          <span className="flex items-center gap-2 text-mute">
            <Cpu size={12} aria-hidden="true" /> Verifier · precompile
          </span>
          <span className="text-bone-dim">0x786C…0100</span>
        </div>
        <div className="mt-3 flex items-start gap-2.5 rounded-lg border border-signal/25 bg-signal/[0.06] px-3 py-2.5">
          <ShieldCheck size={15} className="mt-0.5 shrink-0 text-signal" aria-hidden="true" />
          <p className="text-[12px] leading-snug text-bone-dim">
            <span className="font-semibold text-bone">Both valid → funds move.</span> Either missing → no withdrawal.
          </p>
        </div>
      </div>
    </aside>
  );
}

export function Hero() {
  return (
    <section className="relative border-b border-line pb-12 pt-9 sm:pb-16 sm:pt-14 lg:pb-20 lg:pt-16" aria-labelledby="hero-title">
      <div className="grid items-center gap-10 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,0.7fr)] lg:gap-12 xl:gap-16">
        <div className="min-w-0">
          <p className="rise eyebrow flex flex-wrap items-center gap-x-3 gap-y-2">
            <span className="inline-flex items-center gap-2">
              <span className="live-dot" aria-hidden="true" />
              <span className="text-bone">X Layer mainnet · Chain 196</span>
            </span>
            <span className="hidden h-3 w-px bg-line-strong sm:inline-block" aria-hidden="true" />
            <span>Post-quantum savings</span>
          </p>

          <h1
            id="hero-title"
            className="rise rise-1 mt-6 text-[clamp(2.05rem,5.6vw,4rem)] font-semibold leading-[0.98] tracking-[-0.045em] text-bone"
          >
            EVM wallet sends.
            <span className="mt-1.5 block font-serif text-[1.07em] font-normal italic leading-[1] tracking-[-0.02em] text-signal">
              ML-DSA key authorizes.
            </span>
          </h1>

          <p className="rise rise-2 mt-6 max-w-[56ch] text-[0.975rem] leading-relaxed text-bone-dim sm:text-lg">
            A capped OKB/USDT savings vault on X Layer. Every withdrawal passes through two independent gates: the bound
            EVM wallet that sends the transaction, and an ML-DSA-65 key that authorizes it from this browser. A stolen
            wallet key alone cannot drain your savings.
          </p>

          <div className="rise rise-3 mt-8 flex flex-wrap items-center gap-3">
            <a href="#vault" className="btn btn-signal">
              Open the vault <ArrowDown size={15} aria-hidden="true" />
            </a>
            <a href="#onchain-proof" className="btn btn-ghost">
              See the live proof <ArrowRight size={15} aria-hidden="true" />
            </a>
          </div>

          <ul className="rise rise-4 mt-7 flex flex-wrap gap-x-5 gap-y-2 font-mono text-[10.5px] uppercase tracking-[0.11em] text-mute">
            <li className="flex items-center gap-1.5">
              <span className="h-1 w-1 rounded-full bg-warn" aria-hidden="true" />
              Unaudited beta
            </li>
            <li className="flex items-center gap-1.5">
              <span className="h-1 w-1 rounded-full bg-bone-dim" aria-hidden="true" />
              Hard caps 20 OKB / 20,000 USDT
            </li>
            <li className="flex items-center gap-1.5">
              <span className="h-1 w-1 rounded-full bg-bone-dim" aria-hidden="true" />
              No admin · No upgrade · No yield
            </li>
          </ul>
        </div>

        <WithdrawalGate />
      </div>
    </section>
  );
}
