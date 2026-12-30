import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { Toaster } from 'sonner';
import { KeyringProvider } from './keyring/KeyringProvider.js';
import { EvmWalletProvider } from './wallet/EvmWalletProvider.js';
import App from './App.js';
import './index.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <KeyringProvider>
      <EvmWalletProvider>
        <App />
        <Toaster theme="dark" position="bottom-right" />
      </EvmWalletProvider>
    </KeyringProvider>
  </StrictMode>,
);
