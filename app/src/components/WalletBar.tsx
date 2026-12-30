import { useEffect } from 'react';
import { useEvmWallet } from '../wallet/EvmWalletProvider.js';

export function WalletBar() {
  const wallet = useEvmWallet();

  useEffect(() => {
    if (wallet.selected && wallet.chainId !== null && wallet.chainId !== 196) {
      void wallet.switchToXLayer();
    }
  }, [wallet.selected, wallet.chainId]);

  return (
    <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-slate-800 bg-slate-900/70 p-3">
      {wallet.address ? (
        <>
          <span className="rounded-full bg-emerald-500/10 px-3 py-1 text-xs font-medium text-emerald-300">
            {wallet.selected?.info.name ?? 'Wallet'} · {wallet.address.slice(0, 6)}…{wallet.address.slice(-4)}
          </span>
          <span className="rounded-full bg-slate-800 px-3 py-1 text-xs text-slate-300">Chain {wallet.chainId ?? 'unknown'}</span>
          {wallet.chainId !== 196 && (
            <button onClick={() => void wallet.switchToXLayer()} className="rounded-lg bg-amber-500 px-3 py-1 text-xs font-semibold text-slate-950">Switch to X Layer</button>
          )}
        </>
      ) : (
        <>
          <span className="text-sm text-slate-400">Connect OKX Wallet or MetaMask to continue.</span>
          <button onClick={() => void wallet.connect()} className="rounded-lg bg-cyan-400 px-3 py-1.5 text-sm font-semibold text-slate-950">Connect wallet</button>
        </>
      )}
      {wallet.error && <span className="text-xs text-rose-300">{wallet.error}</span>}
    </div>
  );
}
