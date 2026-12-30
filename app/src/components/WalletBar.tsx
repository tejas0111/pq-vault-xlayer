import { useEffect } from 'react';
import { Wallet } from 'lucide-react';
import { useEvmWallet } from '../wallet/EvmWalletProvider.js';

export function WalletBar() {
  const wallet = useEvmWallet();

  useEffect(() => {
    if (wallet.selected && wallet.chainId !== null && wallet.chainId !== 196) {
      void wallet.switchToXLayer();
    }
  }, [wallet.selected, wallet.chainId]);

  return (
    <div className="flex flex-col items-end gap-1.5">
      {wallet.address ? (
        <div className="flex flex-wrap items-center justify-end gap-2">
          <span className="wallet-pill" title={wallet.selected?.info.name ?? 'Wallet'}>
            <Wallet size={13} className="text-bone-dim" aria-hidden="true" />
            <span className="hidden max-w-[7.5rem] truncate text-mute sm:inline">{wallet.selected?.info.name ?? 'Wallet'}</span>
            <span className="font-mono text-[11.5px] text-bone">
              {wallet.address.slice(0, 6)}…{wallet.address.slice(-4)}
            </span>
          </span>
          {wallet.chainId === 196 ? (
            <span className="wallet-chain">
              <span className="h-1.5 w-1.5 rounded-full bg-signal" aria-hidden="true" />
              X Layer
            </span>
          ) : (
            <>
              <span className="wallet-chain wallet-chain-warn">Chain {wallet.chainId ?? 'unknown'}</span>
              <button type="button" onClick={() => void wallet.switchToXLayer()} className="btn btn-warn btn-xs">
                Switch to X Layer
              </button>
            </>
          )}
        </div>
      ) : (
        <button
          type="button"
          onClick={() => void wallet.connect()}
          className="btn btn-bone btn-sm"
          title="Connect OKX Wallet or MetaMask"
        >
          <Wallet size={14} aria-hidden="true" /> Connect wallet
        </button>
      )}
      {wallet.error && (
        <span role="alert" className="max-w-[18rem] text-right text-[11px] leading-snug text-danger">
          {wallet.error}
        </span>
      )}
    </div>
  );
}
