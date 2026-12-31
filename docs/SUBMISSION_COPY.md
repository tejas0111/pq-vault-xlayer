# PQ Vault — Submission Form Copy

Copy-ready answers for the X Layer × Pump.fun Post-Quantum Ecosystem Hackathon form. Everything below is limited to what is built, deployed, and verifiable in this repo; no placeholders remain. If the form requires a hosted demo-video URL, upload `docs/demo.mp4` and paste the link in the Demo video section.

## Project name

PQ Vault

## One-line pitch

A capped OKB/USDT savings vault on X Layer where a stolen EVM key alone cannot drain your savings: withdrawals require the bound EVM wallet and a valid ML-DSA-65 signature, with time-delayed PQ-key rotation and recovery.

## Project overview

PQ Vault is a non-upgradeable, adminless savings vault for OKB and USDT on X Layer mainnet (chain 196). Each user binds an EVM wallet to an ML-DSA-65 key generated and encrypted in their browser. Withdrawals require both factors: the bound EVM address must send the transaction (`msg.sender`) and provide a valid ML-DSA-65 signature over the action digest, which the vault verifies through X Layer's live ML-DSA-65 precompile (`0x786C617965720000000000000000000000000100`).

On top of the security core:

- **PQ Saver SBT** — a soulbound, non-transferable receipt minted on first deposit (`0x88054FADB4573F4e8E8B984a8B2E3aEbB065a1DE`).
- **Daily ML-DSA check-in** — one PQ-verified transaction per UTC day builds an onchain streak and points (no monetary value).
- **Key rotation** — normal rotation requires EVM + current PQ key and waits 48 hours; recovery requires only the EVM wallet and waits 7 days. The current PQ key can cancel either permissionlessly before finalization. After a recovery cancel, recovery is locked for 7 days (v2 fix) so a stolen EVM key cannot grief-loop re-arm recovery.
- **Hard caps and fee** — 20 OKB and 20,000 USDT deposit caps, 0.25% withdrawal fee accrued to an immutable `feeRecipient`, no admin, no upgrade, no yield.

The web app shows the connected account's own vault balances (`accounts(yourAddress)`) with unlocked / key-locked / different-key states, the registered key hash and the recovery-lockout state. A live onchain proof panel reads totals against both caps, the fee, accrued fees, SBT, delays, the precompile and the nine real mainnet transactions straight from the chain, and reports a failed RPC read rather than guessing. Check-in is disabled with the exact reason when it is already done for the UTC day, the balance is zero or the key is locked; the read-only proof panel never assumes the key is unlocked and derives its check-in note from onchain account state only; deposit/withdraw amounts clear only after a confirmed receipt and over-balance amounts are rejected; removing a browser key asks for confirmation; the Security verify reports failures too.

The repo contains the Solidity contracts, 13 Foundry tests (including the 7-day recovery lockout), a Vite/React frontend with 4 crypto tests, deployment and verification scripts, and real X Layer mainnet smoke transactions.

## Team

Solo builder. I handled the contract design and implementation, tests, frontend, browser key management, mainnet deployment and Sourcify verification, smoke transactions, and documentation.

## Target users

- X Layer savers holding OKB or USDT who want a second, post-quantum factor on long-lived savings.
- Post-quantum-native traders and community members who already manage ML-DSA keys (e.g. PQ20, VECT, QFun users) and want to lock profits behind a PQ key.
- Early post-quantum users who want to use X Layer's live PQ capability today through an existing EVM wallet, without waiting for a wallet-level PQ upgrade.

## Business model

0.25% withdrawal fee accrued onchain to an immutable `feeRecipient`. There is no token and no yield today. Beta deposits are capped at 20 OKB and 20,000 USDT per vault to limit loss while the code is unaudited. Future paths, not yet built: sharing yield if the vault is integrated with a lending venue such as Aave or Morpho, and white-label vault deployments for DAOs or treasuries. The model is at beta stage and not yet proven at scale; current onchain activity is smoke-level, not broad user traction.

## How it applies X Layer post-quantum capabilities

- **ML-DSA-65 precompile (mainnet):** `PQVault` calls `0x786C617965720000000000000000000000000100` directly with `pk || sig || msg` for registration, withdrawals, check-in, rotation, and cancellation, and checks the 1/0 result onchain. The live script `app/scripts/verify-precompile.ts` confirms a valid signature returns `true` and a tampered one returns `false`.
- **SDK-style local keygen and signing:** the frontend vendors the ML-DSA module from the X Layer PQ SDK (`okx/xlayer-sdk`, `pqc/js/ml-dsa`, pinned `@noble/post-quantum@0.7.1` / `@noble/hashes@2.4.0`). Keys are generated locally, encrypted with AES-256-GCM + scrypt, and stored in IndexedDB, with export/import backups. No seed phrase or EVM private key is requested.
- **SBT:** the vault mints a PQ Saver soulbound receipt on first deposit; transfers are disabled and only the vault can mint.
- **Check-in:** daily ML-DSA-signed check-in creates repeat PQ-verified onchain activity and an onchain streak.
- **Rotation and recovery:** time-delayed PQ-key rotation (48h, EVM + PQ) and EVM-initiated recovery (7d), both cancelable by the current PQ key; recovery locks for 7 days after a cancel.
- **Compatibility today:** works with existing EVM wallets (OKX Wallet, MetaMask) on X Layer; it does not depend on the not-yet-broadly-shipped OKX Wallet PQ upgrade.

## Onchain proof and verification

- Deploy tx: `0x5c0a6824697d528137d79cae3dc5da946a00aff53b6140512935e1d2d3a7a72e`
- PQVault: `0xD433724AA55800bAF2cbfB61790db84a79e0E2E7`
- PQVaultSBT: `0x88054FADB4573F4e8E8B984a8B2E3aEbB065a1DE`
- Sourcify exact match: https://sourcify.dev/server/v2/contract/196/0xD433724AA55800bAF2cbfB61790db84a79e0E2E7

Real mainnet smoke transactions (v2):

- register: `0xcda38e2ddc2c0d06ada10dce7d0ac3ef6fe86c8d229b3e11b74de962431af421`
- depositOKB: `0x0ecf2bc50fa87aa848e214763b21d5f8dd7fee05e9c7c7ae96e9f72c443b2ad7`
- checkIn: `0xb37b8af2119554157e50a21cf63b2aea2ba419fa0cd355f719a40e6a01dcbf6c`
- withdrawOKB: `0x4bef2f9690e9b6ce408689494bb48e568e2e62be8d33cf76ade3c2c11162ff44`
- rotation initiate / cancel: `0xfb51c243f4e35fee8a3e49db3d5c5bd33cc4363aa92d0da857b428ec1e579a7c` / `0x949661a6b964e28257e732af166dc4365f5f7011935531b40fa451fb8a1e3cd8`
- recovery initiate / cancel: `0x6ff9b024ddf27522c46ee9e142a598c125102a4c911970b871426aadb1db2188` / `0xc20b20bf6622c49d05fbddb6ba588ea9d27765d2c8c0dd2724f93218e12a7ee2`

Checks:

- `forge test -vvv` → 13 passed, 0 failed.
- `cd app && pnpm exec vitest run src/lib/mldsa.test.ts src/lib/digest.test.ts src/lib/vault.test.ts` → 4 passed.
- `cd app && pnpm build` → TypeScript + Vite build succeed.
- `cd app && pnpm exec tsx scripts/verify-precompile.ts` → valid `true`, tampered `false`.

## Demo video

`docs/demo.mp4` in the repo — 85.0 s, 1920×1080, 30 fps, H.264 + AAC 48 kHz stereo (27.5 MB). Eight scenes: the problem, the old way, the vault, two gates, onchain proof, SBT and check-in, rotation and recovery, fine print and close. Real narration (edge-tts `en-US-AndrewNeural`) over an original synthesized score, with motion graphics and 2× stills of the live site. It is not a screen recording and not a recorded wallet session; scenes 01–02 are labelled illustrations, scene 04 shows the contract's real `InvalidKey` / `InvalidSignature` errors from a passing Foundry test, scene 05 lists the nine confirmed mainnet transactions and Sourcify fields, and finalize-after-delay / the 7-day recovery lock are stated on screen as test-covered contract logic. No user counts, TVL, volume, revenue, audit or yield claims appear in the film.

- Narration stem: `docs/demo-voiceover.mp3` (85.0 s, 48 kHz stereo). Editable sources: `docs/video/` (`script.md`, `compose/`, `audio/`, `assets/`, `stills/`; rebuild steps in `docs/video/README.md`). Shotlist and truth notes: `docs/DEMO_VIDEO_SHOTLIST.md`.
- Hosted URL: not uploaded yet. If the form requires a link, upload `docs/demo.mp4` and paste the URL here.

## Links

- Repo: https://github.com/tejas0111/pq-vault-xlayer
- Live app: https://tejas0111.github.io/pq-vault-xlayer/ (backup: https://pq-vault-xlayer-2026.netlify.app/)
- Contract on X Layer explorer: https://www.okx.com/web3/explorer/xlayer/evm/address/0xD433724AA55800bAF2cbfB61790db84a79e0E2E7
- Sourcify: https://sourcify.dev/server/v2/contract/196/0xD433724AA55800bAF2cbfB61790db84a79e0E2E7
- Deploy tx: `0x5c0a6824697d528137d79cae3dc5da946a00aff53b6140512935e1d2d3a7a72e` (explorer: https://www.okx.com/web3/explorer/xlayer)
- Launch film: `docs/demo.mp4`, voiceover stem `docs/demo-voiceover.mp3`, sources `docs/video/script.md` and `docs/video/`
- Launch film shotlist: `docs/DEMO_VIDEO_SHOTLIST.md`
- Long-form demo script: `docs/DEMO_SCRIPT.md`

## Honest limitations

- Unaudited beta. Hard caps limit loss. No admin, no upgrade, no yield.
- If the EVM key is lost, funds are frozen in v2 — there is no EVM-owner recovery.
- If both the EVM and PQ keys are stolen, funds can be withdrawn.
- A stolen EVM key can initiate recovery; the current PQ key can cancel within 7 days. If the PQ key is also lost, the attacker can finalize after 7 days. After a recovery cancel, recovery is locked for 7 days.
- Finalizing rotation/recovery after the delay is covered by Foundry tests (`warp`); it was not waited out on mainnet. Likewise, USDT deposit/withdraw is covered by Foundry tests only, with no USDT smoke transaction.
- The 7-day recovery lockout after a cancel is implemented in the contract (`cancelPending` / `initiateRecovery`) and covered by the Foundry test `testRecoveryCancelLocksRecoveryForSevenDays`: after a PQ-key cancel, `initiateRecovery` reverts `NotReady` immediately and at lockout expiry minus one second, and succeeds again once the 7 days pass. It was not exercised on mainnet.
- PQ Saver SBT and check-in points have no monetary value.
- Onchain activity is real but early (smoke transactions); no user, TVL, or revenue metrics are claimed.
- The latest web UX pass (own balances, onchain proof panel, guarded check-in, visible recovery lockout, key-removal confirmation) is in `app/src` and verified in a local production build plus a headless-browser check of the proof panel. As of 2026-12-31 14:00 UTC it was not yet on the public Pages build (`dfce621`); it publishes on the next push (`docs/VERIFICATION.md` §6 shows how to confirm from the served bundle). The wallet-gated flows were not walked through in a browser with a connected wallet.
- The demo film is motion graphics plus live-site stills with TTS narration; it is not a screen recording, and no wallet transaction is performed on camera.
- USDT issuer, X Layer network/RPC, and browser key-management risks apply.
