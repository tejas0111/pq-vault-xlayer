export interface Eip1193Provider {
  request(args: { method: string; params?: unknown[] | object }): Promise<unknown>;
  on?(event: string, listener: (...args: unknown[]) => void): void;
  removeListener?(event: string, listener: (...args: unknown[]) => void): void;
}

export interface Eip6963ProviderInfo {
  uuid: string;
  name: string;
  icon: string;
  rdns: string;
}

export interface Eip6963ProviderDetail {
  info: Eip6963ProviderInfo;
  provider: Eip1193Provider;
}

export function discoverProviders(onChange: (providers: Eip6963ProviderDetail[]) => void): () => void {
  const found = new Map<string, Eip6963ProviderDetail>();

  const onAnnounce = (event: Event) => {
    const detail = (event as CustomEvent<Eip6963ProviderDetail>).detail;
    if (!detail?.info?.uuid) return;
    found.set(detail.info.uuid, detail);
    onChange([...found.values()]);
  };

  window.addEventListener('eip6963:announceProvider', onAnnounce as EventListener);
  window.dispatchEvent(new Event('eip6963:requestProvider'));

  const fallbackTimer = window.setTimeout(() => {
    if (found.size > 0) return;
    const win = window as unknown as { okxwallet?: Eip1193Provider; ethereum?: Eip1193Provider };
    const provider = win.okxwallet ?? win.ethereum;
    if (!provider) return;
    const detail: Eip6963ProviderDetail = {
      info: {
        uuid: 'injected-fallback',
        name: win.okxwallet ? 'OKX Wallet' : 'Browser wallet',
        icon: '',
        rdns: win.okxwallet ? 'com.okex.wallet' : 'injected',
      },
      provider,
    };
    found.set(detail.info.uuid, detail);
    onChange([...found.values()]);
  }, 300);

  return () => {
    window.clearTimeout(fallbackTimer);
    window.removeEventListener('eip6963:announceProvider', onAnnounce as EventListener);
  };
}
