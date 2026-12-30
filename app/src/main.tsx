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
        <Toaster
          theme="dark"
          position="bottom-right"
          toastOptions={{
            style: {
              background: '#0f130f',
              border: '1px solid rgba(239, 233, 220, 0.16)',
              color: '#efe9dc',
              borderRadius: '0.75rem',
              fontFamily: '"Instrument Sans", ui-sans-serif, system-ui, sans-serif',
            },
          }}
        />
      </EvmWalletProvider>
    </KeyringProvider>
  </StrictMode>,
);
