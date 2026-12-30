# Hackathon submission draft

## Project name
PQ Vault

## One-line pitch
A capped OKB/USDT savings vault on X Layer where a stolen EVM key alone cannot drain your savings: withdrawals need the bound EVM wallet and a valid ML-DSA-65 signature, with time-delayed PQ-key rotation and recovery.

## Target users
X Layer savers holding OKB/USDT, PQ-native traders who want to lock profits behind a PQ key, and launchpad/PQ communities that already manage ML-DSA keys.

## Business model
0.25% withdrawal fee accrued to an immutable fee recipient. Hard beta caps: 20 OKB + 20,000 USDT. Future: yield share if integrated with Aave/Morpho, white-label vaults for DAOs/treasuries. No token, no fabricated revenue, no fake activity.

## Post-quantum integration
- Direct calls to X Layer mainnet ML-DSA-65 precompile `0x786C617965720000000000000000000000000100` inside the vault.
- Two-factor withdrawal: bound EVM account + ML-DSA signature over action/token/amount/nonce/deadline.
- Time-delayed normal rotation (48h) and recovery (7d), cancelable by the current PQ key.
- Browser-native ML-DSA key management; no new custody/upgrade admin.
- PQ Saver SBT + daily ML-DSA check-in for repeat onchain activity.

## Mainnet
- PQVault: `0xD433724AA55800bAF2cbfB61790db84a79e0E2E7`
- PQVaultSBT: `0x88054FADB4573F4e8E8B984a8B2E3aEbB065a1DE`
- Deploy tx: `0x5c0a6824697d528137d79cae3dc5da946a00aff53b6140512935e1d2d3a7a72e`
- Sourcify: https://sourcify.dev/server/v2/contract/196/0xD433724AA55800bAF2cbfB61790db84a79e0E2E7
- Smoke txs:
  - register: `0xcda38e2ddc2c0d06ada10dce7d0ac3ef6fe86c8d229b3e11b74de962431af421`
  - depositOKB: `0x0ecf2bc50fa87aa848e214763b21d5f8dd7fee05e9c7c7ae96e9f72c443b2ad7`
  - checkIn (ML-DSA): `0xb37b8af2119554157e50a21cf63b2aea2ba419fa0cd355f719a40e6a01dcbf6c`
  - withdrawOKB (EVM+PQ): `0x4bef2f9690e9b6ce408689494bb48e568e2e62be8d33cf76ade3c2c11162ff44`
  - rotation initiate/cancel: `0xfb51c243f4e35fee8a3e49db3d5c5bd33cc4363aa92d0da857b428ec1e579a7c` / `0x949661a6b964e28257e732af166dc4365f5f7011935531b40fa451fb8a1e3cd8`
  - recovery initiate/cancel: `0x6ff9b024ddf27522c46ee9e142a598c125102a4c911970b871426aadb1db2188` / `0xc20b20bf6622c49d05fbddb6ba588ea9d27765d2c8c0dd2724f93218e12a7ee2`

## Verification
- Repo: `https://github.com/tejas0111/pq-vault-xlayer`
- Commands: `forge test -vvv`; `cd app && pnpm vitest run ... && pnpm build`
- Live app: `https://6b3578345c5ef52e285c4968--pq-vault-xlayer-2026.netlify.app`
- Demo video: `docs/demo.mp4 (75s captioned proof video; voiceover recording still recommended)`

## Honest notes
Unaudited beta; hard caps; no yield; EVM key loss freezes funds in v1; both keys compromised loses funds; recovery has a 7-day race window. PQ Saver SBT/points have no monetary value. User/onchain targets are modest and real: 10–30 depositors, real mainnet txs, no fabricated metrics.
