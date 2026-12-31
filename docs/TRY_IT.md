# Try PQ Vault (real mainnet)

This is a real X Layer mainnet beta. Use small amounts you can afford to lose. No admin, no upgrade, no yield.

**Pilot offer (for X Layer teams/treasuries):** use PQ Vault as a capped two-factor vault for a small treasury test. You get verifiable onchain ML-DSA withdrawal proof, a live UI, and a public tx log. We do not fabricate users or metrics.

## Fastest path (browser)
1. Open https://tejas0111.github.io/pq-vault-xlayer/
2. Connect OKX Wallet / MetaMask on **X Layer mainnet (chain 196)**.
3. Create an ML-DSA key (stored encrypted in your browser). Download the backup.
4. Click **Register key** (wallet pays gas; PQ key signs).
5. Deposit a small amount of OKB or USDT (caps: 20 OKB / 20,000 USDT).
6. Run **Daily ML-DSA check-in** (PQ signature verified onchain).
7. Withdraw a small amount (requires EVM wallet + ML-DSA signature).

## Verify without trusting the UI
```bash
# clone + run tests
git clone https://github.com/tejas0111/pq-vault-xlayer.git
cd pq-vault-xlayer && forge test -vvv
cd app && pnpm install && pnpm vitest run src/lib/mldsa.test.ts src/lib/digest.test.ts src/lib/vault.test.ts

# read live contract state (no wallet needed)
cd app && npx tsx scripts/status.ts
# verify ML-DSA precompile on mainnet
cd app && npx tsx scripts/verify-precompile.ts
```

## Contracts (mainnet)
- PQVault: `0xD433724AA55800bAF2cbfB61790db84a79e0E2E7`
- PQVaultSBT: `0x88054FADB4573F4e8E8B984a8B2E3aEbB065a1DE`
- ML-DSA precompile: `0x786C617965720000000000000000000000000100`
- Sourcify: https://sourcify.dev/server/v2/contract/196/0xD433724AA55800bAF2cbfB61790db84a79e0E2E7

## Evidence / honesty
- Real team smoke txs are listed in `docs/VERIFICATION.md` and shown in the app proof panel.
- No external user txs are claimed. If you test it, your tx hash is your own proof.
- Not audited. EVM key loss freezes funds in this contract version.
