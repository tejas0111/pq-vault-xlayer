# PQ Vault

[![CI](https://github.com/tejas0111/pq-vault-xlayer/actions/workflows/ci.yml/badge.svg)](https://github.com/tejas0111/pq-vault-xlayer/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
[![Live app](https://img.shields.io/badge/live%20app-GitHub%20Pages-brightgreen)](https://tejas0111.github.io/pq-vault-xlayer/)

A capped OKB/USDT savings vault on **X Layer mainnet (chain 196)** where **withdrawals require both the bound EVM wallet and a valid ML-DSA-65 signature**, verified by X Layer's live precompile. A stolen EVM key alone cannot drain your savings.

Built for the X Layer × Pump.fun Post-Quantum Ecosystem Hackathon (Build X Series).

**Try it:** https://tejas0111.github.io/pq-vault-xlayer/ · **Backup:** https://pq-vault-xlayer-2026.netlify.app/ · **Film (85 s, narrated):** [docs/demo.mp4](docs/demo.mp4) · **Judge packet:** [docs/JUDGE_PACKET.md](docs/JUDGE_PACKET.md)

![PQ Vault landing page on X Layer mainnet](docs/screenshots/live-desktop.png)

## At a glance

- **Vault:** `0xD433724AA55800bAF2cbfB61790db84a79e0E2E7` ([explorer](https://www.okx.com/web3/explorer/xlayer/evm/address/0xD433724AA55800bAF2cbfB61790db84a79e0E2E7), [Sourcify exact match](https://sourcify.dev/server/v2/contract/196/0xD433724AA55800bAF2cbfB61790db84a79e0E2E7))
- **PQ Saver SBT (soulbound):** `0x88054FADB4573F4e8E8B984a8B2E3aEbB065a1DE`
- **ML-DSA-65 precompile:** `0x786C617965720000000000000000000000000100`
- **Caps and fee:** 20 OKB / 20,000 USDT deposit caps; 0.25% withdrawal fee to an immutable `feeRecipient`
- **No admin, no upgrade, no yield.** Unaudited beta.

## Try it

1. Open the live app and connect OKX Wallet or MetaMask on X Layer mainnet (chain 196).
2. Create an ML-DSA-65 key with a passphrase, then click **Register key**.
3. Deposit OKB or USDT; the first deposit mints the soulbound PQ Saver SBT.
4. Withdraw: the wallet sends the transaction, and the PQ key signs the action digest.
5. Check in once per UTC day, or use the **Rotation** tab for 48h key rotation / 7d recovery.

What the Vault tab shows, so you can check the claim before depositing:

- **Your own position, not the vault TVL.** OKB and USDT balances are read from `accounts(yourAddress)` on X Layer, with a `Key unlocked · can transact` / `Read-only · PQ key locked` / `Read-only · different key` badge. The registered key hash and the recovery-lockout state sit under the balances.
- **Live onchain proof panel.** Totals against both caps, the 0.25% fee, accrued fees, SBT address, rotation/recovery delays, the ML-DSA-65 precompile address, and the nine real mainnet transactions below. It refreshes every 15 s; if an RPC read fails it says so instead of showing guessed values. It is a read-only chain reader: its check-in note is derived from onchain account state only (already checked in today / needs a positive balance / account state allows a check-in, sending also needs the key unlocked in this browser) and never claims your PQ key is unlocked.
- **Guards that give a reason.** Check-in is disabled with the exact reason when you already checked in today (UTC), hold no balance, or the key is locked. Deposit/withdraw keep your amount if the transaction fails and clear it only after a confirmed receipt; over-balance amounts are rejected and **Max** fills your balance; removing a browser key asks for confirmation; the Security tab reports a failed local or precompile check instead of only a success toast.

> **Deploy note (2026-12-31 14:00 UTC):** the public GitHub Pages build was commit `dfce621`. The UX pass above is in `app/src`, was verified in a local production build, and publishes on the next push to `feat/pq-vault` (CI + Deploy Pages). Once a Deploy Pages run for a later commit has succeeded, the live build includes it — `docs/VERIFICATION.md` §6 shows how to confirm from the bundle name. The film's live-site stills were captured from the public site on 2026-12-31, so they show the earlier UI, not this panel.

## Quickstart (fresh clone)

Prerequisites: git, [Foundry](https://book.getfoundry.sh/) (`forge`), Node 24, pnpm 11. `forge-std` is a git submodule. CI (`.github/workflows/ci.yml`) runs the Foundry and app jobs on every push and pull request.

```bash
git clone https://github.com/tejas0111/pq-vault-xlayer.git
cd pq-vault-xlayer
git submodule update --init --recursive

# Contracts: 13 passed
forge test -vvv

cd app
pnpm install --frozen-lockfile

# App crypto tests: 4 passed; then type-check + Vite build
cp .env.example .env
pnpm exec vitest run src/lib/mldsa.test.ts src/lib/digest.test.ts src/lib/vault.test.ts
pnpm build

# Optional read-only check of the live ML-DSA-65 precompile (no funds spent)
pnpm exec tsx scripts/verify-precompile.ts

# Local dev server
pnpm dev
```

`app/.env` is gitignored and only needs the public `VITE_VAULT_ADDRESS`; the tracked `app/.env.example` already points at the live vault. Never put a private key or seed phrase in it.

## Architecture

```mermaid
flowchart LR
  U[User browser] -->|create or import ML-DSA key| K[Encrypted local key vault]
  U -->|connect wallet| W[OKX Wallet or MetaMask]
  W -->|send tx and pay gas| C[PQVault contract]
  K -->|sign action digest| S[ML-DSA-65 signature]
  S --> W
  C -->|"pk + sig + digest"| P["ML-DSA-65 precompile 0x786C...0100"]
  P -->|"1 valid / 0 invalid"| C
  C -->|first deposit| B[PQ Saver SBT]
  C -->|daily PQ check-in| PTS[Onchain streak and points]
  C -->|"withdraw net of 0.25% fee"| U
```

## How it works

1. Create a 32-byte seed locally; derive an ML-DSA-65 keypair; store the key encrypted (AES-256-GCM + scrypt) in IndexedDB, with an encrypted backup export.
2. Register the key on the vault (`registerPQKey`). The EVM wallet pays gas; the PQ key signs the registration digest.
3. Deposit OKB or approve + deposit USDT. The first deposit mints the PQ Saver SBT.
4. Withdraw. The bound EVM address must send the transaction (`msg.sender`) and the PQ key must sign the withdrawal digest; the contract verifies it through the X Layer ML-DSA-65 precompile.
5. Check in once per UTC day with the PQ key to build an onchain streak and points (no monetary value).
6. Rotate: normal rotation (EVM + current PQ key, 48h) or recovery (EVM only, 7d). The current PQ key can cancel either before finalization. After a recovery cancel, the contract locks recovery for 7 days (v2 fix) so a stolen EVM key cannot immediately re-arm it; this lockout is enforced in `PQVault.sol` and covered by the Foundry test `testRecoveryCancelLocksRecoveryForSevenDays` in `test/PQVault.t.sol` (see [docs/VERIFICATION.md](docs/VERIFICATION.md)).

## Verify

| Check | Command | Observed (2026-12-31) |
|---|---|---|
| Contracts | `forge test -vvv` | 13 passed, 0 failed |
| App crypto | `cd app && pnpm exec vitest run src/lib/mldsa.test.ts src/lib/digest.test.ts src/lib/vault.test.ts` | 4 passed |
| Frontend build | `cd app && pnpm build` | `tsc` + Vite build succeed (`✓ built in 6.17s`, emits `assets/index-85vCxE82.js`) |
| Live precompile (read-only) | `cd app && pnpm exec tsx scripts/verify-precompile.ts` | `valid signature: true`, `tampered signature: false` |
| Demo film | `ffprobe docs/demo.mp4`; `ffmpeg -v error -i docs/demo.mp4 -f null -` | 85.0 s, 1920×1080, 30 fps, H.264 + AAC 48 kHz stereo; decodes clean, exit 0 |
| Live app | https://tejas0111.github.io/pq-vault-xlayer/ | HTTP 200; CI and Deploy Pages workflows succeeded on pushed commit `dfce621` (2026-12-31). See the deploy note above: the UX pass in `app/src` is not in that build yet |

Full commands, outputs, tx hashes and untested paths: [docs/VERIFICATION.md](docs/VERIFICATION.md).

## Mainnet addresses

| Item | Value |
|---|---|
| PQVault | `0xD433724AA55800bAF2cbfB61790db84a79e0E2E7` |
| PQVaultSBT | `0x88054FADB4573F4e8E8B984a8B2E3aEbB065a1DE` |
| USDT | `0x1E4a5963aBFD975d8c9021ce480b42188849D41d` |
| ML-DSA-65 precompile | `0x786C617965720000000000000000000000000100` |
| Chain ID | `196` |
| RPC | `https://rpc.xlayer.tech` (fallback `https://xlayerrpc.okx.com`) |
| Explorer | `https://www.okx.com/web3/explorer/xlayer` |


## Try it / verify (B2B pilot-ready)

- **Browser:** https://tejas0111.github.io/pq-vault-xlayer/ (X Layer mainnet, chain 196)
- **Step-by-step:** [`docs/TRY_IT.md`](docs/TRY_IT.md)
- **Pilot offer (teams/treasuries):** run a capped beta vault, verify ML-DSA two-factor withdrawals on mainnet, and record real tx evidence in [`docs/PILOT.md`](docs/PILOT.md) (no fake users).
- **Public pilot log (real users only):** [`docs/PILOT.md`](docs/PILOT.md)
- **Onchain status script:** `cd app && npx tsx scripts/status.ts`
- **Precompile proof:** `cd app && npx tsx scripts/verify-precompile.ts`
## Live mainnet proof

Deploy tx: `0x5c0a6824697d528137d79cae3dc5da946a00aff53b6140512935e1d2d3a7a72e`

Smoke transactions (real X Layer mainnet transactions on the v2 vault):

| Action | Transaction hash |
|---|---|
| register | `0xcda38e2ddc2c0d06ada10dce7d0ac3ef6fe86c8d229b3e11b74de962431af421` |
| depositOKB | `0x0ecf2bc50fa87aa848e214763b21d5f8dd7fee05e9c7c7ae96e9f72c443b2ad7` |
| checkIn (ML-DSA) | `0xb37b8af2119554157e50a21cf63b2aea2ba419fa0cd355f719a40e6a01dcbf6c` |
| withdrawOKB (EVM + PQ) | `0x4bef2f9690e9b6ce408689494bb48e568e2e62be8d33cf76ade3c2c11162ff44` |
| rotation initiate | `0xfb51c243f4e35fee8a3e49db3d5c5bd33cc4363aa92d0da857b428ec1e579a7c` |
| rotation cancel | `0x949661a6b964e28257e732af166dc4365f5f7011935531b40fa451fb8a1e3cd8` |
| recovery initiate | `0x6ff9b024ddf27522c46ee9e142a598c125102a4c911970b871426aadb1db2188` |
| recovery cancel | `0xc20b20bf6622c49d05fbddb6ba588ea9d27765d2c8c0dd2724f93218e12a7ee2` |

View any hash at `https://www.okx.com/web3/explorer/xlayer/evm/tx/<hash>`. Rotation and recovery finalization after the delay is covered by Foundry tests (`warp`), not waited out on mainnet. USDT deposit/withdraw is covered by Foundry tests; no USDT smoke transaction was run.

## Demo

[![PQ Vault film poster](docs/video/stills/poster.jpg)](docs/demo.mp4)

- **Film:** [docs/demo.mp4](docs/demo.mp4) — 85.0 s, 1920×1080, 30 fps, H.264 + AAC 48 kHz stereo (27.5 MB). Eight scenes: the problem, the old way, the vault, two gates, onchain proof, SBT and check-in, rotation and recovery, fine print and close.
- **Narration stem:** [docs/demo-voiceover.mp3](docs/demo-voiceover.mp3) — 85.0 s, 192 kbps, 48 kHz stereo, time-aligned to picture. Real TTS (edge-tts `en-US-AndrewNeural`, +6% rate, −2 Hz) over an original synthesized score and SFX; no stock footage or third-party audio.
- **Editable sources:** [docs/video/script.md](docs/video/script.md) (narration, scene timings, on-screen copy, proof sources) and [docs/video/](docs/video) (`compose/` film stage, render, audio scripts; `audio/` per-scene narration; `assets/` site captures and fonts; `stills/`). Rebuild steps: [docs/video/README.md](docs/video/README.md).
- **Shotlist / EDL:** [docs/DEMO_VIDEO_SHOTLIST.md](docs/DEMO_VIDEO_SHOTLIST.md)
- **Long-form script (2–3 min):** [docs/DEMO_SCRIPT.md](docs/DEMO_SCRIPT.md)
- **Screenshots:** [docs/screenshots/](docs/screenshots) (`live-desktop.png`, `live-mobile.png`, `pages-mobile.png`, local `vault.png`, `vault-mobile.png`)

What is real in the film, and what is illustration:

- Scenes 01–02 (the stolen-key wallet, the "one signing key" stack) are motion-graphics illustrations, labelled `ILLUSTRATION` on screen; the 8.500 OKB balance is not a real account.
- Live-site visuals are 2× PNG stills of the public app pushed in with compositor motion. The film is **not** a screen recording and **not** a recorded wallet session; no transaction is sent on camera.
- Scene 04 uses the contract's real custom errors (`InvalidKey`, `InvalidSignature`) from a passing Foundry test; no failed mainnet transaction is staged.
- Scene 05 lists nine confirmed mainnet transactions (the deploy plus the eight smoke txs above) and the Sourcify exact-match fields, read from the chain on 2026-12-31.
- Finalize-after-delay and the 7-day post-cancel recovery lock are contract logic covered by Foundry tests (`warp`), and the film says so on screen.
- No user counts, TVL, volume, revenue, audit or yield claims appear in the film.

## Security notes and limitations

- **Unaudited beta.** Hard caps limit loss. No admin, no upgrade, no yield.
- **If the EVM key is lost, funds are frozen in v2.** There is no EVM-owner recovery.
- **If both the EVM and PQ keys are stolen, funds can be withdrawn.** No contract can stop both factors being compromised.
- **A stolen EVM key can initiate recovery**, but the current PQ key can cancel within 7 days; after a cancel, the contract locks recovery for 7 days. If the PQ key is also lost, the attacker can finalize.
- **Finalize-after-ETA and the 7-day recovery lockout are not exercised by mainnet smoke txs.** Rotation and recovery finalization, and the lockout after a recovery cancel, are covered by Foundry tests (`warp`); the lockout was not exercised on mainnet.
- **There is no USDT smoke transaction.** USDT deposit/withdraw is covered by Foundry tests only.
- **No EVM private key or seed phrase is ever requested.** The PQ key never leaves the browser unencrypted.
- PQ Saver SBT and check-in points have no monetary value. USDT issuer risk, X Layer network/RPC risk, and browser key-management risk apply.

## Repository layout

- `src/PQVault.sol` — vault contract (deposits, two-factor withdrawals, rotation/recovery, check-in, SBT mint).
- `src/PQVaultSBT.sol` — soulbound receipt token.
- `test/` — Foundry tests, mock USDT, test harness.
- `script/Deploy.s.sol` — deployment script.
- `app/` — Vite + React frontend, browser ML-DSA key management, tests, `verify-precompile.ts` and `status.ts` scripts.
- `docs/` — [judge packet](docs/JUDGE_PACKET.md), [verification](docs/VERIFICATION.md), [submission](docs/SUBMISSION.md) and [form copy](docs/SUBMISSION_COPY.md), [deployment](docs/DEPLOYMENT.md), [brief](docs/brief.md), the film and its [sources](docs/video), [shotlist](docs/DEMO_VIDEO_SHOTLIST.md), screenshots. Internal notes: `docs/superpowers/`, `docs/PROGRESS.md`, `docs/RESEARCH.md`.

## License

MIT License. Copyright (c) 2026 PQ Vault contributors. See [LICENSE](LICENSE).
