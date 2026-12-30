import { useState } from 'react';
import { WalletBar } from './components/WalletBar.js';
import { Hero } from './components/Hero.js';
import { VaultPage } from './pages/VaultPage.js';
import { RotationPage } from './pages/RotationPage.js';
import { SecurityPage } from './pages/SecurityPage.js';
import { DocsPage } from './pages/DocsPage.js';
import { EXPLORER, VAULT_ADDRESS } from './config.js';

type Tab = 'vault' | 'rotation' | 'security' | 'docs';

const TABS: ReadonlyArray<readonly [Tab, string, string]> = [
  ['vault', 'Vault', '01'],
  ['rotation', 'Rotation', '02'],
  ['security', 'Security', '03'],
  ['docs', 'Docs', '04'],
];

function BrandMark() {
  return (
    <span className="brand-mark" aria-hidden="true">
      <svg viewBox="0 0 32 32" fill="none" className="h-full w-full">
        <rect x="1" y="1" width="30" height="30" rx="8" fill="#0f130f" stroke="rgba(239,233,220,0.22)" />
        <path d="M11 14V11.5C11 8.46 13.24 6 16 6C18.76 6 21 8.46 21 11.5V14" stroke="#d6ff3f" strokeWidth="2.2" strokeLinecap="round" />
        <rect x="8.5" y="14" width="15" height="11.5" rx="2.6" fill="#efe9dc" />
        <circle cx="16" cy="18.8" r="1.9" fill="#0f130f" />
        <rect x="15.1" y="19.2" width="1.8" height="3.6" rx="0.9" fill="#0f130f" />
      </svg>
    </span>
  );
}

export default function App() {
  const [tab, setTab] = useState<Tab>('vault');
  const activeLabel = TABS.find(([id]) => id === tab)?.[1] ?? '';
  return (
    <div className="flex min-h-screen flex-col">
      <a href="#main" className="skip-link">
        Skip to content
      </a>

      <header className="sticky top-0 z-30 border-b border-line bg-ink-950/85 backdrop-blur-xl">
        <div className="mx-auto flex w-full max-w-6xl flex-wrap items-center gap-x-3 gap-y-3 px-4 py-3 sm:px-6 lg:px-8">
          <div className="flex items-center gap-2.5">
            <BrandMark />
            <div className="leading-none">
              <p className="text-[17px] font-semibold tracking-[-0.025em] text-bone">PQ Vault</p>
              <p className="mt-1 hidden font-mono text-[9px] uppercase tracking-[0.16em] text-mute sm:block">
                Post-quantum savings
              </p>
            </div>
            <span className="ml-1 hidden rounded-full border border-warn/35 bg-warn/[0.08] px-2 py-0.5 font-mono text-[9px] font-medium uppercase tracking-[0.13em] text-warn md:inline-block">
              Unaudited beta
            </span>
          </div>

          <nav aria-label="Primary" className="order-3 w-full lg:order-none lg:mx-auto lg:w-auto">
            <div className="grid grid-cols-4 gap-1 rounded-xl border border-line bg-ink-900/80 p-1 lg:flex lg:rounded-full">
              {TABS.map(([id, label, num]) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setTab(id)}
                  aria-current={tab === id ? 'page' : undefined}
                  className={`nav-tab ${tab === id ? 'is-active' : ''}`}
                >
                  <span className="hidden font-mono text-[9px] tracking-[0.08em] opacity-60 sm:inline">{num}</span>
                  {label}
                </button>
              ))}
            </div>
          </nav>

          <div className="order-2 ml-auto min-w-0 lg:order-none">
            <WalletBar />
          </div>
        </div>
      </header>

      {tab === 'vault' ? (
        <div className="mx-auto w-full max-w-6xl px-4 sm:px-6 lg:px-8">
          <Hero />
        </div>
      ) : (
        <h1 className="sr-only">PQ Vault — {activeLabel}</h1>
      )}

      <main id="main" className="mx-auto w-full max-w-6xl flex-1 px-4 pt-7 sm:px-6 sm:pt-10 lg:px-8">
        {tab === 'vault' && <VaultPage onNavigate={setTab} />}
        {tab === 'rotation' && <RotationPage />}
        {tab === 'security' && <SecurityPage />}
        {tab === 'docs' && <DocsPage />}
      </main>

      <footer className="mt-16 border-t border-line">
        <div className="mx-auto flex w-full max-w-6xl flex-col gap-3 px-4 py-6 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
          <p className="max-w-xl font-mono text-[10.5px] uppercase leading-relaxed tracking-[0.13em] text-mute">
            Unaudited beta · no admin · no upgrade · no yield · hard caps
          </p>
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 font-mono text-[10.5px] uppercase tracking-[0.13em] text-mute">
            <a
              className="transition-colors hover:text-signal"
              href={`${EXPLORER}/evm/address/${VAULT_ADDRESS}`}
              target="_blank"
              rel="noreferrer"
            >
              Explorer ↗
            </a>
            <a
              className="transition-colors hover:text-signal"
              href={`https://sourcify.dev/server/v2/contract/196/${VAULT_ADDRESS}`}
              target="_blank"
              rel="noreferrer"
            >
              Sourcify ↗
            </a>
            <span>X Layer · 196</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
