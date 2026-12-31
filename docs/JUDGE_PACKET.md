# PQ Vault — Judge Packet

## Submission

- **Project:** PQ Vault
- **One-liner:** A capped OKB/USDT savings vault on X Layer where a stolen EVM key alone cannot drain your savings.
- **Live app (GitHub Pages):** https://tejas0111.github.io/pq-vault-xlayer/ — HTTP 200, verified 2026-12-31
- **Backup app (Netlify):** https://pq-vault-xlayer-2026.netlify.app/ — HTTP 200
- **Repo:** https://github.com/tejas0111/pq-vault-xlayer
- **PQVault (X Layer mainnet, chain 196):** `0xD433724AA55800bAF2cbfB61790db84a79e0E2E7`
- **PQ Saver SBT:** `0x88054FADB4573F4e8E8B984a8B2E3aEbB065a1DE`
- **Deploy tx:** `0x5c0a6824697d528137d79cae3dc5da946a00aff53b6140512935e1d2d3a7a72e`
- **Sourcify:** https://sourcify.dev/server/v2/contract/196/0xD433724AA55800bAF2cbfB61790db84a79e0E2E7 — `creationMatch: exact_match`, `runtimeMatch: exact_match`
- **Demo film:** [`docs/demo.mp4`](demo.mp4) — 85.0 s, 1920×1080, 30 fps, H.264 + AAC 48 kHz stereo (27.5 MB). Eight scenes with real narration (edge-tts `en-US-AndrewNeural`) over an original synthesized score, motion graphics and live-site stills. **Not** a screen recording and **not** a recorded wallet session; scenes 01–02 are labelled illustrations.
- **Narration stem / sources:** [`docs/demo-voiceover.mp3`](demo-voiceover.mp3) · [`docs/video/script.md`](video/script.md) · [`docs/video/`](video) (film stage, render and audio scripts; rebuild steps in [`docs/video/README.md`](video/README.md)) · [`docs/DEMO_VIDEO_SHOTLIST.md`](DEMO_VIDEO_SHOTLIST.md) (full EDL and truth notes)
- **Screenshots:** `docs/screenshots/live-desktop.png` (live desktop), `live-mobile.png`, `pages-mobile.png`, `vault.png`, `vault-mobile.png`
- **Deployment state (2026-12-31 14:00 UTC):** GitHub Pages served commit `dfce621`. The web UX pass listed under "Web app (latest pass)" below is in `app/src`, verified in a local production build, and goes live with the next push to `feat/pq-vault` (CI + Deploy Pages). If a Deploy Pages run for a later commit has succeeded since, it is already live; `VERIFICATION.md` §6 shows how to confirm from the served bundle name. The film's live-site stills were captured from the public build, so they show the earlier UI.

## Verify in two minutes

1. **Read the deployed code:** open the Sourcify link above — exact match for creation and runtime bytecode.
2. **Run the tests:**
   - `forge test -vvv` → 13 passed, 0 failed.
   - `cd app && pnpm exec vitest run src/lib/mldsa.test.ts src/lib/digest.test.ts src/lib/vault.test.ts` → 4 passed.
   - `cd app && pnpm build` → `tsc` + Vite build succeed.
3. **Check the live precompile:** `cd app && pnpm exec tsx scripts/verify-precompile.ts` → `valid signature: true`, `tampered signature: false` (read-only, no funds).
4. **Check the real transactions:** the eight smoke hashes below are confirmed mainnet transactions (`status 1`). Append any hash to `https://www.okx.com/web3/explorer/xlayer/evm/tx/`.
5. **Try the app:** open the live URL, connect OKX Wallet or MetaMask on X Layer mainnet (chain 196), create an ML-DSA key with a passphrase, register it, and deposit a small approved amount.

Full commands, outputs, block numbers and untested paths: [`docs/VERIFICATION.md`](VERIFICATION.md).

## What it does

- Users create a local ML-DSA-65 key in the browser (AES-256-GCM + scrypt, stored in IndexedDB, encrypted backup export).
- Register the key on the vault: the EVM wallet pays gas, the PQ key signs the registration digest.
- Deposit OKB or USDT (hard caps: 20 OKB / 20,000 USDT). The first deposit mints the soulbound PQ Saver SBT.
- **Withdrawals need both factors:** the bound EVM wallet must send the transaction (`msg.sender`), and a valid ML-DSA-65 signature is verified through the X Layer precompile `0x786C617965720000000000000000000000000100`.
- Daily ML-DSA check-in builds an onchain streak and points (no monetary value).
- Normal rotation: EVM + current PQ key, 48h delay. Recovery: EVM only, 7-day delay. The current PQ key can cancel either permissionlessly before finalization. After a recovery cancel, recovery is locked for 7 days (v2 fix; contract-enforced and covered by `testRecoveryCancelLocksRecoveryForSevenDays`, which proves `initiateRecovery` reverts `NotReady` until the lockout passes and succeeds again at expiry).
- 0.25% withdrawal fee to an immutable `feeRecipient`. No admin, no upgrade, no yield.

## Frontend surfaces (read these too)

- `app/src/App.tsx` — tabs: Vault / Rotation / Security / Docs
- `app/src/pages/VaultPage.tsx` — connect, key vault, register, deposit/withdraw, check-in, SBT status, own-account balances, live onchain proof panel, tx links
- `app/src/pages/RotationPage.tsx` — rotation/recovery initiate/cancel/finalize UI with countdown and lockout state
- `app/src/pages/SecurityPage.tsx` — threat model, mainnet precompile verify, real tx proof links
- `app/src/pages/DocsPage.tsx` — usage, verification commands, disclosures

### Web app (latest pass, in `app/src`)

Verified by a local production build and a headless-Chromium check of the proof panel (0 console errors, 9 tx links rendered from live reads); the wallet-gated flows were verified by code review and the build, not by a connected-wallet browser run.

- **Own balances, not vault TVL.** The Vault tab reads `accounts(yourAddress)` and shows the connected account's own OKB and USDT with a `Key unlocked · can transact` / `Read-only · PQ key locked` / `Read-only · different key` badge, the registered key hash, and the recovery-lockout state.
- **Live onchain proof panel.** Total OKB/USDT against both caps, the 0.25% fee, accrued fees, SBT, rotation/recovery delays, the precompile address and the nine real mainnet transactions, refreshed every 15 s. A failed RPC read is shown as a failure rather than filled with stale or guessed values. The panel is a read-only chain reader: its check-in note comes from onchain account state only (checked in today / needs a balance / account allows, sending also needs the unlocked key) and never assumes the PQ key is unlocked. Verified in headless Chromium with a connected mock wallet and no unlocked key: the panel showed `Read-only · PQ key locked` and the account-state note, 9 tx links, 0 console errors.
- **Guarded check-in.** Disabled with the exact reason when the account already checked in today (UTC), has no balance, or the PQ key is locked.
- **Amount handling.** Deposit/withdraw inputs clear only after a confirmed receipt; an over-balance amount is rejected client-side; **Max** fills the account's balance.
- **Recovery lockout is visible.** Shown on the position card and the Rotation tab disables recovery initiation while the 7-day lock is active.
- **Safer destructive + verify paths.** Removing a browser key asks for explicit confirmation; the Security verify reports failure when local or precompile verification fails or the precompile call errors.

## Real mainnet proof (smoke txs, all `status 1`)

- register: `0xcda38e2ddc2c0d06ada10dce7d0ac3ef6fe86c8d229b3e11b74de962431af421`
- depositOKB: `0x0ecf2bc50fa87aa848e214763b21d5f8dd7fee05e9c7c7ae96e9f72c443b2ad7`
- checkIn (ML-DSA): `0xb37b8af2119554157e50a21cf63b2aea2ba419fa0cd355f719a40e6a01dcbf6c`
- withdrawOKB (EVM + PQ): `0x4bef2f9690e9b6ce408689494bb48e568e2e62be8d33cf76ade3c2c11162ff44`
- rotation initiate / cancel: `0xfb51c243f4e35fee8a3e49db3d5c5bd33cc4363aa92d0da857b428ec1e579a7c` / `0x949661a6b964e28257e732af166dc4365f5f7011935531b40fa451fb8a1e3cd8`
- recovery initiate / cancel: `0x6ff9b024ddf27522c46ee9e142a598c125102a4c911970b871426aadb1db2188` / `0xc20b20bf6622c49d05fbddb6ba588ea9d27765d2c8c0dd2724f93218e12a7ee2`

Finalize-after-ETA (48h/7d) and USDT deposit/withdraw are covered by Foundry tests, not by mainnet smoke txs.

## Verification summary

- `forge test -vvv` => 13/13 pass (re-run 2026-12-31; includes the 7-day recovery-lockout test).
- `cd app && pnpm exec vitest run src/lib/mldsa.test.ts src/lib/digest.test.ts src/lib/vault.test.ts` => 4/4 pass (re-run 2026-12-31).
- `cd app && pnpm build` => passes; `app/dist` is newer than every `app/src` file.
- `cd app && pnpm exec tsx scripts/verify-precompile.ts` => `valid signature: true`, `tampered signature: false`.
- `ffprobe docs/demo.mp4` => 85.0 s, 1920×1080, 30 fps, H.264 + AAC 48 kHz stereo; `ffmpeg -v error -i docs/demo.mp4 -f null -` => exit 0.
- CI and Deploy Pages workflows: success on pushed commit `dfce621` (the UX pass above is not in that push yet).
- Local production build checked in headless Chromium: "Live onchain proof" renders with vault totals (`0.001 OKB`, `0 USDT`, `<0.01%` / `0%` of caps), the 0.25% fee and 9 tx links; 0 console errors. That panel is not on the public URL yet.

## Official judging criteria (from hackathon page)

1. **Level of commercialization:** clear target audience, viable business model, credible path to long-term operation.
2. **User and onchain activity:** real user growth/retention and onchain engagement.
3. **Post-quantum integration / value:** degree of integration with X Layer mainnet PQ capabilities, including PQ SDK and innovative experiences around OKX Wallet upcoming PQ upgrade, SBTs, and other ecosystem features.
4. **Completeness and experience:** core features complete and deliver a smooth, user-friendly experience.

## Known limitations / risks (honest)

- Unaudited beta; hard caps limit loss. No admin, no upgrade, no yield.
- If the EVM key is lost, funds are frozen in v2 — there is no EVM-owner recovery.
- If both the EVM and PQ keys are stolen, funds can be withdrawn.
- 7-day recovery race: a stolen EVM key can initiate recovery; the current PQ key can cancel within the window. After a cancel, recovery is locked for 7 days; this lockout is enforced onchain and covered by a Foundry test (`warp`, not exercised on mainnet).
- Onchain activity is early: smoke txs are real but there are no external users, TVL or revenue metrics yet.
- Demo film: motion graphics plus live-site stills with real TTS narration. It is not a screen recording and performs no wallet transaction on camera; the onchain evidence is the 9 real transactions, Sourcify and the test suites. Scenes 01–02 are labelled illustrations.
- The latest web UX pass (own balances, onchain proof panel, guarded check-in, visible recovery lockout) is in the repo and verified locally; as of 2026-12-31 14:00 UTC it is not yet on the public Pages URL. A connected-wallet browser walkthrough of those flows was not run.
- Mobile screenshots at 390px show right-edge clipping in the hero text; desktop flows are unaffected.
