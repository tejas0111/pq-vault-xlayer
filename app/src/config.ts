import { createPublicClient, defineChain, fallback, http, type Address } from 'viem';

export const xLayer = defineChain({
  id: 196,
  name: 'X Layer',
  nativeCurrency: { name: 'OKB', symbol: 'OKB', decimals: 18 },
  rpcUrls: {
    default: { http: ['https://rpc.xlayer.tech', 'https://xlayerrpc.okx.com'] },
  },
  blockExplorers: {
    default: { name: 'OKX Explorer', url: 'https://www.okx.com/web3/explorer/xlayer' },
  },
});

export const publicClient = createPublicClient({
  chain: xLayer,
  transport: fallback([http('https://rpc.xlayer.tech'), http('https://xlayerrpc.okx.com')]),
});

export const VAULT_ADDRESS = (import.meta.env.VITE_VAULT_ADDRESS ??
  '0x0000000000000000000000000000000000000000') as Address;

export const USDT_ADDRESS = '0x1E4a5963aBFD975d8c9021ce480b42188849D41d' as const;
export const EXPLORER = 'https://www.okx.com/web3/explorer/xlayer';
export const ZERO_HASH = '0x0000000000000000000000000000000000000000000000000000000000000000' as const;
