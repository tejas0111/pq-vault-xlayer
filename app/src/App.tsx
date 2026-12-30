import { useState } from 'react';
import { WalletBar } from './components/WalletBar.js';
import { VaultPage } from './pages/VaultPage.js';
import { RotationPage } from './pages/RotationPage.js';
import { SecurityPage } from './pages/SecurityPage.js';
import { DocsPage } from './pages/DocsPage.js';

type Tab = 'vault' | 'rotation' | 'security' | 'docs';

export default function App() {
  const [tab, setTab] = useState<Tab>('vault');
  return (
    <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6">
      <header className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-cyan-400">X Layer · Post-Quantum Savings</p>
          <h1 className="mt-1 text-3xl font-semibold tracking-tight text-white">PQ Vault</h1>
          <p className="mt-1 max-w-2xl text-sm text-slate-400">A capped OKB/USDT vault where a stolen EVM key alone cannot drain your savings. Withdrawals need your EVM wallet and an ML-DSA signature.</p>
        </div>
        <WalletBar />
      </header>
      <nav className="mb-6 flex flex-wrap gap-2">
        {([
          ['vault', 'Vault'],
          ['rotation', 'Rotation'],
          ['security', 'Security'],
          ['docs', 'Docs'],
        ] as const).map(([id, label]) => (
          <button key={id} onClick={() => setTab(id)} className={`rounded-full px-4 py-2 text-sm font-medium ${tab === id ? 'bg-cyan-400 text-slate-950' : 'bg-slate-900 text-slate-300 hover:bg-slate-800'}`}>{label}</button>
        ))}
      </nav>
      <main className="rounded-3xl border border-slate-800 bg-slate-900/40 p-5 sm:p-6">
        {tab === 'vault' && <VaultPage />}
        {tab === 'rotation' && <RotationPage />}
        {tab === 'security' && <SecurityPage />}
        {tab === 'docs' && <DocsPage />}
      </main>
      <footer className="mt-6 text-center text-xs text-slate-600">Unaudited beta · no admin · no upgrade · no yield · hard caps</footer>
    </div>
  );
}
