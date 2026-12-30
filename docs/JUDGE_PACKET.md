# PQ Vault — Judge Packet

## Submission
- Project: **PQ Vault**
- One-liner: A capped OKB/USDT savings vault on X Layer where a stolen EVM key alone cannot drain your savings.
- Live mainnet contract: `0xD433724AA55800bAF2cbfB61790db84a79e0E2E7`
- PQ Saver SBT: `0x88054FADB4573F4e8E8B984a8B2E3aEbB065a1DE`
- Deploy tx: `0x5c0a6824697d528137d79cae3dc5da946a00aff53b6140512935e1d2d3a7a72e`
- Sourcify (exact match): https://sourcify.dev/server/v2/contract/196/0xD433724AA55800bAF2cbfB61790db84a79e0E2E7
- Repo: https://github.com/tejas0111/pq-vault-xlayer
- Live app (Netlify preview, HTTP 200): https://6b3578345c5ef52e285c4968--pq-vault-xlayer-2026.netlify.app/
- Demo video: `docs/demo.mp4` (75s captioned proof video; narrated recording still recommended)
- Mobile/desktop screenshots: `docs/screenshots/live-mobile.png`, `docs/screenshots/live-desktop.png`

## What it does
- Users create a local ML-DSA-65 key (browser, encrypted with AES-256-GCM + scrypt).
- Register key on vault (EVM wallet pays gas; PQ key signs registration digest).
- Deposit OKB or USDT (capped: 20 OKB / 20,000 USDT). First deposit mints a soulbound PQ Saver SBT.
- Withdraw requires **both**: bound EVM wallet (`msg.sender`) + valid ML-DSA-65 signature verified via X Layer precompile `0x786C617965720000000000000000000000000100`.
- Daily ML-DSA check-in creates repeat onchain activity (streak/points, no monetary value).
- Normal rotation: EVM + current PQ key, 48h delay. Recovery: EVM only, 7-day delay. Current PQ key can cancel either permissionlessly before finalization. v2 fix: after a recovery cancel, recovery is locked for 7 days to prevent EVM-only grief-loop re-arming.
- 0.25% withdrawal fee to immutable fee recipient. No admin, no upgrade, no yield.

## Frontend surfaces (read these too)
- `app/src/App.tsx` — tabs: Vault / Rotation / Security / Docs
- `app/src/pages/VaultPage.tsx` — connect, key vault, register, deposit/withdraw, check-in, SBT status, live tx links
- `app/src/pages/RotationPage.tsx` — rotation/recovery initiate/cancel/finalize UI with countdown
- `app/src/pages/SecurityPage.tsx` — threat model, mainnet precompile verify, real tx proof links
- `app/src/pages/DocsPage.tsx` — usage, verification commands, disclosures

## Real mainnet proof (smoke txs)
- register: `0xcda38e2ddc2c0d06ada10dce7d0ac3ef6fe86c8d229b3e11b74de962431af421`
- depositOKB: `0x0ecf2bc50fa87aa848e214763b21d5f8dd7fee05e9c7c7ae96e9f72c443b2ad7`
- checkIn (ML-DSA): `0xb37b8af2119554157e50a21cf63b2aea2ba419fa0cd355f719a40e6a01dcbf6c`
- withdrawOKB (EVM+PQ): `0x4bef2f9690e9b6ce408689494bb48e568e2e62be8d33cf76ade3c2c11162ff44`
- rotation initiate/cancel: `0xfb51c243f4e35fee8a3e49db3d5c5bd33cc4363aa92d0da857b428ec1e579a7c` / `0x949661a6b964e28257e732af166dc4365f5f7011935531b40fa451fb8a1e3cd8`
- recovery initiate/cancel: `0x6ff9b024ddf27522c46ee9e142a598c125102a4c911970b871426aadb1db2188` / `0xc20b20bf6622c49d05fbddb6ba588ea9d27765d2c8c0dd2724f93218e12a7ee2`

## Verification
- `forge test -vvv` => 12/12 pass.
- `cd app && pnpm vitest run src/lib/mldsa.test.ts src/lib/digest.test.ts src/lib/vault.test.ts` => 4/4 pass.
- `cd app && pnpm build` => passes.
- `cd app && pnpm exec tsx scripts/verify-precompile.ts` => precompile valid=true, tampered=false.

## Official judging criteria (from hackathon page)
1. Level of commercialization: clear target audience, viable business model, credible path to long-term operation.
2. User and onchain activity: real user growth/retention and onchain engagement.
3. Post-quantum integration / value: degree of integration with X Layer mainnet PQ capabilities, including PQ SDK and innovative experiences around OKX Wallet upcoming PQ upgrade, SBTs, and other ecosystem features.
4. Completeness and experience: core features complete and deliver a smooth, user-friendly experience.

## Known limitations / risks (honest)
- Unaudited beta; hard caps limit loss.
- If EVM key is lost, funds frozen in v1.
- If both EVM and PQ keys are stolen, funds can be withdrawn.
- 7-day recovery race: stolen EVM key can initiate recovery; current PQ key can cancel within window.
- No yield; no admin/upgrade.
- User traction is early; smoke txs are real but not broad user adoption.
- Demo video: `docs/demo.mp4` (75s captioned proof video; narrated recording still recommended).
