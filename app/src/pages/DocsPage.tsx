export function DocsPage() {
  return (
    <div className="space-y-5 text-sm text-slate-300">
      <div>
        <h2 className="text-xl font-semibold text-white">How PQ Vault works</h2>
        <p className="mt-1 text-slate-400">A capped OKB/USDT savings vault on X Layer mainnet. Withdrawals require the bound EVM wallet and a valid ML-DSA-65 signature.</p>
      </div>

      <ol className="list-decimal space-y-2 pl-5">
        <li>Connect OKX Wallet or MetaMask on X Layer mainnet (chain 196).</li>
        <li>Create a local ML-DSA-65 key in the Vault tab. It is encrypted with AES-256-GCM + scrypt and stored in this browser.</li>
        <li>Register the key on the vault. This costs gas; the EVM wallet sends the transaction and the PQ key signs the registration digest.</li>
        <li>Deposit OKB or USDT. The first deposit mints a soulbound PQ Saver SBT. Caps are 20 OKB and 20,000 USDT.</li>
        <li>Withdraw with your EVM wallet + PQ key. A 0.25% fee is accrued to the immutable fee recipient.</li>
        <li>Check in once per UTC day with your ML-DSA key to build a streak and onchain points.</li>
        <li>Normal rotation needs EVM + current PQ key and waits 48 hours. Recovery needs only the EVM wallet and waits 7 days; the current PQ key can cancel either before finalization.</li>
      </ol>

      <div className="rounded-2xl border border-slate-800 bg-slate-950/60 p-4">
        <h3 className="font-medium text-white">Verify locally</h3>
        <pre className="mt-2 overflow-x-auto rounded-xl border border-slate-800 bg-slate-950 p-3 text-xs text-slate-300">{`# contract tests
forge test -vvv

# app crypto tests
cd app && pnpm vitest run src/lib/mldsa.test.ts src/lib/digest.test.ts src/lib/vault.test.ts

# read an account (replace ADDRESS)
cast call $VITE_VAULT_ADDRESS "accounts(address)(bytes32,bytes32,uint64,uint8,uint256,uint256,uint256,uint64,uint64,uint256)" ADDRESS --rpc-url https://rpc.xlayer.tech`}</pre>
      </div>

      <div className="rounded-2xl border border-slate-800 bg-slate-950/60 p-4">
        <h3 className="font-medium text-white">Security disclosures</h3>
        <ul className="mt-2 list-disc space-y-1 pl-5 text-xs text-slate-400">
          <li>Unaudited beta. No admin, no upgrade, no yield. Hard caps limit loss.</li>
          <li>Losing the EVM key freezes funds in v1. Losing the PQ key can be recovered with the EVM wallet after 7 days.</li>
          <li>Losing both keys means funds can be taken. Never share your passphrase, secret key, or backup file.</li>
          <li>PQ Saver SBT and points have no monetary value; they are activity receipts.</li>
          <li>No EVM private key or seed phrase is ever requested by this app.</li>
        </ul>
      </div>

      <div className="rounded-2xl border border-slate-800 bg-slate-950/60 p-4">
        <h3 className="font-medium text-white">Business model</h3>
        <p className="mt-2 text-xs text-slate-400">0.25% withdrawal fee to an immutable fee recipient. Future versions can add yield share and white-label vaults. No token, no fabricated revenue, no fake activity.</p>
      </div>
    </div>
  );
}
