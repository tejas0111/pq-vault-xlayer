import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { createWalletClient, custom, getAddress, type Address, type WalletClient } from 'viem';
import { xLayer } from '../config.js';
import { discoverProviders, type Eip6963ProviderDetail } from './eip6963.js';

export interface EvmWalletContextValue {
  providers: Eip6963ProviderDetail[];
  selected: Eip6963ProviderDetail | null;
  address: Address | null;
  chainId: number | null;
  error: string | null;
  walletClient: WalletClient | null;
  connect: (detail?: Eip6963ProviderDetail) => Promise<void>;
  switchToXLayer: () => Promise<void>;
}

const EvmWalletContext = createContext<EvmWalletContextValue | null>(null);

export function EvmWalletProvider({ children }: { children: ReactNode }) {
  const [providers, setProviders] = useState<Eip6963ProviderDetail[]>([]);
  const [selected, setSelected] = useState<Eip6963ProviderDetail | null>(null);
  const [address, setAddress] = useState<Address | null>(null);
  const [chainId, setChainId] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => discoverProviders(setProviders), []);

  const connect = useCallback(
    async (detail?: Eip6963ProviderDetail) => {
      setError(null);
      const target = detail ?? selected ?? providers[0];
      if (!target) {
        setError('No supported wallet found. Install OKX Wallet or MetaMask and refresh.');
        return;
      }
      try {
        const accounts = (await target.provider.request({ method: 'eth_requestAccounts' })) as string[];
        const hexChain = (await target.provider.request({ method: 'eth_chainId' })) as string;
        if (!accounts[0]) throw new Error('No account returned');
        setSelected(target);
        setAddress(getAddress(accounts[0]));
        setChainId(Number(hexChain));
      } catch (e) {
        setError(e instanceof Error ? e.message : 'Wallet connection failed');
      }
    },
    [providers, selected],
  );

  const switchToXLayer = useCallback(async () => {
    if (!selected) throw new Error('Connect a wallet first');
    try {
      await selected.provider.request({ method: 'wallet_switchEthereumChain', params: [{ chainId: '0xc4' }] });
    } catch (e) {
      const code = (e as { code?: number }).code;
      if (code === 4902) {
        await selected.provider.request({
          method: 'wallet_addEthereumChain',
          params: [
            {
              chainId: '0xc4',
              chainName: 'X Layer',
              nativeCurrency: { name: 'OKB', symbol: 'OKB', decimals: 18 },
              rpcUrls: ['https://rpc.xlayer.tech'],
              blockExplorerUrls: ['https://www.okx.com/web3/explorer/xlayer'],
            },
          ],
        });
      } else {
        throw e;
      }
    }
    const hexChain = (await selected.provider.request({ method: 'eth_chainId' })) as string;
    setChainId(Number(hexChain));
  }, [selected]);

  const walletClient = useMemo<WalletClient | null>(() => {
    if (!selected || !address) return null;
    return createWalletClient({ account: address, chain: xLayer, transport: custom(selected.provider as never) });
  }, [selected, address]);

  const value = useMemo<EvmWalletContextValue>(
    () => ({ providers, selected, address, chainId, error, walletClient, connect, switchToXLayer }),
    [providers, selected, address, chainId, error, walletClient, connect, switchToXLayer],
  );

  return <EvmWalletContext.Provider value={value}>{children}</EvmWalletContext.Provider>;
}

export function useEvmWallet(): EvmWalletContextValue {
  const ctx = useContext(EvmWalletContext);
  if (!ctx) throw new Error('useEvmWallet must be used inside EvmWalletProvider');
  return ctx;
}
