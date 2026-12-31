# Long-form demo script (2–3 minutes, optional)

> The shipped film is `docs/demo.mp4` (84s) and follows `docs/DEMO_VIDEO_SHOTLIST.md`. Use this longer script only if you re-record a live, human-narrated walkthrough. Do not present it as the shipped film.

1. **Problem (20s):** A stolen EVM key drains a wallet. Official PQ smart accounts exist but have no key-rotation selectors. PQ Vault protects OKB/USDT with an EVM wallet + ML-DSA second factor and time-delayed rotation.
2. **Create key (20s):** Open PQ Vault, connect OKX Wallet on X Layer (chain 196), create an ML-DSA key with a passphrase. Show fingerprint and encrypted local vault.
3. **Register (20s):** Click Register key. EVM wallet pays gas; browser signs the PQ registration digest. Show tx on explorer and registered state.
4. **Deposit (20s):** Deposit a small approved amount of OKB and USDT. Show PQ Saver SBT minted, balances, caps, and total TVL.
5. **Two-factor withdrawal (30s):** Show that an EVM-only call cannot withdraw (Foundry test or a failed attempt). Withdraw with the EVM wallet + PQ key; show fee/net, balance update, and explorer tx.
6. **Check-in (15s):** Click Daily ML-DSA check-in; show streak/points and tx.
7. **Rotation (30s):** Generate a new key backup; initiate normal rotation (EVM + old PQ key); show 48h countdown; cancel with old PQ key (permissionless); initiate recovery (EVM only); show 7-day countdown and cancel. Note that recovery is then locked for 7 days, and that finalize-after-ETA is covered by Foundry tests.
8. **Security/verify (20s):** Security page: explain threat model, caps, limitations; verify a signature locally and against the X Layer precompile.
9. **Close (15s):** Business model: 0.25% withdrawal fee, immutable fee recipient, future yield/white-label. Link repo, contract, verification commands, and honest unaudited-beta disclosure.
