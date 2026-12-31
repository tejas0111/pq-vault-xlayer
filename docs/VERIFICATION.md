# Verification

Everything below was run or observed against this repository and the live X Layer mainnet v2 deployment. Commands are copy-pasteable from a fresh clone with `forge-std` initialized. Re-run them to confirm; do not rely on this file alone.

## 1. Contracts — Foundry

```bash
git submodule update --init --recursive
forge test -vvv
```

Result (2026-12-31): **13 passed, 0 failed, 0 skipped** (`test/PQVault.t.sol:PQVaultTest`).

| Test | What it proves |
|---|---|
| `testRegisterAndDepositOKB` | PQ key registration + OKB deposit accounting |
| `testRegisterRejectsDuplicateBadLengthAndExpired` | Registration rejects duplicate key, wrong key length, expired deadline |
| `testDepositRequiresRegistrationAndEnforcesCaps` | Deposits need a registered key; 20 OKB / 20,000 USDT caps hold |
| `testWithdrawOKBRequiresEVMPQAndUpdatesAccounting` | OKB withdrawal needs bound EVM sender + valid ML-DSA signature; fee and balances update |
| `testWithdrawRejectsWrongKeyInvalidSignatureExpiredAndReplay` | Wrong EVM key, bad signature, expired deadline and replay all revert |
| `testWithdrawUSDTAndClaimFees` | USDT withdrawal path and fee claim work |
| `testNormalRotationDelayCancelAndFinalize` | 48h normal rotation: initiate (EVM + PQ), cancel by old PQ key, finalize after delay |
| `testRecoveryCanBeCancelledByOldPQ` | 7d EVM-only recovery can be cancelled by the old PQ key |
| `testRecoveryCancelLocksRecoveryForSevenDays` | After a PQ-key cancel, `initiateRecovery` reverts `NotReady` for the full 7-day `recoveryLockedUntil` window (checked right away and at lockout − 1 s), the lockout is per-account (bob unaffected), and recovery can be initiated again once the lockout passes (new pending recovery with a fresh ETA) |
| `testRecoveryFinalizeAfterDelayAndCancelAfterEtaReverts` | Recovery cannot finalize before 7d, finalizes at the ETA, and cancelling at/after the ETA reverts (`Expired`) |
| `testCheckInRequiresDepositAndAccruesStreakAndSbt` | Check-in needs a deposit, accrues streak, mints SBT once |
| `testSbtIsSoulboundAndOnlyVaultMints` | SBT is non-transferable and only the vault can mint |
| `testQuoteFeeAndReceiveReverts` | Fee quote math; direct OKB transfers to the vault revert |

## 2. App crypto tests + build

```bash
cd app
pnpm install --frozen-lockfile
pnpm exec vitest run src/lib/mldsa.test.ts src/lib/digest.test.ts src/lib/vault.test.ts
pnpm build
```

Result: **4 tests passed** (3 files) (`digest.test.ts`: fixed vector; `mldsa.test.ts`: sign, verify, reject tampering; `vault.test.ts`: encrypt/decrypt, wrong passphrase + tampering). Re-run 2026-12-31 after the proof-panel change: 3 files passed, 4 tests passed. `pnpm build` (`tsc && vite build`) succeeds — re-run 2026-12-31, `✓ built in 6.17s`, emitting `dist/assets/index-85vCxE82.js` (705.14 kB, gzip 214.54 kB), `dist/assets/index-BEBhYZij.css` and `dist/assets/ccip-EI_CpGwm.js`. That bundle replaces `index-ByMxfAW_.js` (the build before the proof-panel fix) and is newer than every file in `app/src`, so the local production build contains the current UX pass and the read-only proof-panel fix.

## 3. Live ML-DSA-65 precompile check (read-only, no funds)

```bash
cd app
pnpm exec tsx scripts/verify-precompile.ts
```

Observed output (re-run 2026-12-31 14:0x UTC, X Layer mainnet block `79957043`):

```
rpc: https://rpc.xlayer.tech
block: 79957043
precompile: 0x786c617965720000000000000000000000000100
valid signature: true
tampered signature: false
```

## 4. Mainnet deployment

| Item | Value |
|---|---|
| PQVault | `0xD433724AA55800bAF2cbfB61790db84a79e0E2E7` |
| PQVaultSBT | `0x88054FADB4573F4e8E8B984a8B2E3aEbB065a1DE` |
| Deploy tx | `0x5c0a6824697d528137d79cae3dc5da946a00aff53b6140512935e1d2d3a7a72e` |
| Deploy status | success, block `79894028` |
| Deployer / fee recipient | `0x2e421d2f1CFffEcD0C13bfF645778ED04DEC41eC` |
| Sourcify | `creationMatch: exact_match`, `runtimeMatch: exact_match` (verified 2026-12-30T20:38:07Z, matchId `64445719`) |

Sourcify: https://sourcify.dev/server/v2/contract/196/0xD433724AA55800bAF2cbfB61790db84a79e0E2E7

Onchain reads (`cast call`, 2026-12-31 14:10 UTC):

```bash
RPC=https://rpc.xlayer.tech
VAULT=0xD433724AA55800bAF2cbfB61790db84a79e0E2E7
cast call $VAULT "feeRecipient()(address)" --rpc-url $RPC   # 0x2e421d2f1CFffEcD0C13bfF645778ED04DEC41eC
cast call $VAULT "sbt()(address)" --rpc-url $RPC             # 0x88054FADB4573F4e8E8B984a8B2E3aEbB065a1DE
cast call $VAULT "totalOkb()(uint256)" --rpc-url $RPC       # 1000000000000000 (0.001 OKB)
cast call $VAULT "totalUsdt()(uint256)" --rpc-url $RPC      # 0
cast call $VAULT "accruedFeesOkb()(uint256)" --rpc-url $RPC # 2500000000000 (0.0000025 OKB)
cast call $VAULT "accruedFeesUsdt()(uint256)" --rpc-url $RPC # 0
```

These are the values the app's "Live onchain proof" panel reads (it renders `0.001 OKB`, `0 USDT`, `<0.01%` of the 20 OKB cap and `0%` of the 20,000 USDT cap).

## 5. Mainnet smoke transactions

All rows are real X Layer mainnet transactions, each confirmed `status 1 (success)` via `cast receipt` on 2026-12-31 (blocks `79894135`–`79894152`, 2026-12-30 20:39 UTC). Re-checked 2026-12-31 14:09 UTC: `cast receipt <hash> status` → `true` and the block numbers below for all nine hashes (deploy included). Append a hash to `https://www.okx.com/web3/explorer/xlayer/evm/tx/`.

| Action | Tx hash | Block | Notes |
|---|---|---|---|
| Register key | `0xcda38e2ddc2c0d06ada10dce7d0ac3ef6fe86c8d229b3e11b74de962431af421` | `79894135` | gas only |
| Deposit OKB | `0x0ecf2bc50fa87aa848e214763b21d5f8dd7fee05e9c7c7ae96e9f72c443b2ad7` | `79894137` | mints PQ Saver SBT |
| Daily check-in | `0xb37b8af2119554157e50a21cf63b2aea2ba419fa0cd355f719a40e6a01dcbf6c` | `79894140` | ML-DSA precompile call |
| Withdraw OKB | `0x4bef2f9690e9b6ce408689494bb48e568e2e62be8d33cf76ade3c2c11162ff44` | `79894142` | EVM + PQ signature; 0.25% fee accrued |
| Rotation initiate | `0xfb51c243f4e35fee8a3e49db3d5c5bd33cc4363aa92d0da857b428ec1e579a7c` | `79894144` | 48h delay |
| Rotation cancel | `0x949661a6b964e28257e732af166dc4365f5f7011935531b40fa451fb8a1e3cd8` | `79894146` | cancelled with current PQ key |
| Recovery initiate | `0x6ff9b024ddf27522c46ee9e142a598c125102a4c911970b871426aadb1db2188` | `79894149` | EVM only; 7d delay |
| Recovery cancel | `0xc20b20bf6622c49d05fbddb6ba588ea9d27765d2c8c0dd2724f93218e12a7ee2` | `79894152` | sets 7-day recovery lockout (v2) |

Not run on mainnet (do not infer otherwise):

- **Finalize rotation/recovery after the ETA** — covered by Foundry tests with `warp`; waiting 48h/7d was not done for the smoke run.
- **USDT deposit/withdraw** — covered by Foundry tests (`testWithdrawUSDTAndClaimFees` and deposit cap tests); only OKB deposit/withdraw has a mainnet smoke tx.
- **Recovery re-initiation during the 7-day lockout** — the lockout is implemented in `src/PQVault.sol` (`cancelPending` sets `recoveryLockedUntil` when a recovery is cancelled; `initiateRecovery` reverts `NotReady` until it expires) and covered by the Foundry test `testRecoveryCancelLocksRecoveryForSevenDays` (reverts at once and at lockout − 1 s, succeeds at expiry). No mainnet re-initiation was attempted during the lockout.

## 6. Live app and automation

| Endpoint | Check (2026-12-31) |
|---|---|
| https://tejas0111.github.io/pq-vault-xlayer/ (primary) | HTTP 200 |
| https://pq-vault-xlayer-2026.netlify.app/ (backup) | HTTP 200 |
| GitHub Actions `CI` on `dfce621` | completed / success |
| GitHub Actions `Deploy Pages` on `dfce621` | completed / success |

The workflow runs above are for the latest pushed commit `dfce621`. Local uncommitted work after that commit is verified by the commands in sections 1–3 and 7, not by those runs.

**Which build is live (2026-12-31 14:00 UTC).** The GitHub Pages site serves `assets/index-DMuqfXRo.js`. The local production build of the working tree (`app/dist/assets/index-85vCxE82.js`) contains the newer UX strings (`Already checked in today`, `Read-only · PQ key locked`, `Remove this key from this browser`, `Recovery is locked for`); the live bundle does not. So the UX pass in section 7 is in the repo and verified locally, but is **not yet deployed**. Pushing `feat/pq-vault` triggers CI + Deploy Pages, which build `app/dist` from the same sources — after that run completes, re-check the live bundle hash the same way:

```bash
curl -sL https://tejas0111.github.io/pq-vault-xlayer/ | grep -o 'assets/[^"]*\.js'
```

The Netlify backup serves a different bundle again (`assets/index-PeP4eXkW.js`); treat GitHub Pages as the primary URL.

Screenshots in `docs/screenshots/`:

- `live-desktop.png` — live GitHub Pages, desktop.
- `live-mobile.png`, `pages-mobile.png` — live app at 390px width (Netlify and GitHub Pages).
- `vault.png`, `vault-mobile.png` — local production build of the same UI.

Known cosmetic issue: the mobile captures show right-edge clipping of the hero text at 390px width. It does not affect contract behavior or the desktop layout, and was not fixed in this documentation pass.

## 7. Web app UX pass (in working tree, not yet on Pages)

What was run (2026-12-31, after the proof-panel fix):

1. `pnpm exec vitest run src/lib/mldsa.test.ts src/lib/digest.test.ts src/lib/vault.test.ts` → 4 passed. `pnpm build` → `✓ built in 6.17s`, emits `dist/assets/index-85vCxE82.js` (705.14 kB, gzip 214.54 kB) and `dist/assets/index-BEBhYZij.css`.
2. Served `app/dist` on `127.0.0.1:4181` and loaded it in headless Chromium (Playwright, 1440×1000) with an injected read-only EIP-1193 mock wallet (`window.ethereum`: `eth_requestAccounts` → `0x2e421d2f1CFffEcD0C13bfF645778ED04DEC41eC`, `eth_chainId` → `0xc4`), then clicked **Connect wallet**. No PQ key payload was loaded, so the connected account's key stayed locked:
   - "Live onchain proof" panel populated from the public RPC: `TOTAL OKB IN VAULT 0.001 OKB <0.01% OF 20 OKB CAP`, `TOTAL USDT IN VAULT 0 USDT 0% OF 20,000 USDT CAP`, `WITHDRAWAL FEE 0.25%`, `ACCRUED FEES · UNCLAIMED 0.000003 OKB / 0 USDT`, SBT, delays (Rotation 48h / Recovery 7d), precompile; `9` links to `/evm/tx/` in the panel; "TEAM SMOKE TESTS · NOT USER ACTIVITY" label.
   - Account block: `POINTS 10`, `STREAK 1`, `LAST CHECK-IN 2026-12-30 UTC`, `Recovery lockout: active until 2027-01-06 20:39 UTC`. The check-in note read **"Account state allows a check-in today (UTC). Sending it also needs the registered ML-DSA key unlocked in this browser."** The old wording "Onchain check-in is available today" was **absent**.
   - Key badge showed `Read-only · PQ key locked`; `Key unlocked · can transact` was absent. The proof strip showed `13/13 tests`.
   - 0 console errors, 0 page errors.
   - Earlier pass (2026-12-31 13:55–14:16 UTC) on the prior build `index-ByMxfAW_.js`, without a connected wallet: proof panel populated from the RPC with 9 tx links and 0 console errors. That build predates the proof-panel fix and is superseded by the run above.
3. Code paths inspected against the claimed behaviour:
   - own balances + read-only states: `PositionCard` in `app/src/pages/VaultPage.tsx` (`accounts(yourAddress)`, badges `Key unlocked · can transact`, `Read-only · PQ key locked`, `Read-only · different key`, recovery lockout line).
   - guarded check-in: `checkInEligibility(account, canSign)` is used only where unlock state is known (the check-in card with `!!signer`, and `handleCheckIn()`, which returns early without a signer) and returns the "Already checked in today (UTC day N)", "needs a positive vault balance" or "Unlock the registered ML-DSA key" reason.
   - read-only proof panel: `LiveOnchainPanel` no longer calls `checkInEligibility(account, true)`; it uses `checkInAccountNote(account)`, which reads only `lastCheckInDay` and balances and says that sending a check-in also needs the registered key unlocked in this browser.
   - clear-on-success / Max / over-balance: `submitAmount()` rejects `parsed > max` client-side and calls `clear('')` only when `run()` returned a tx hash (receipt confirmed).
   - remove-key confirmation: `confirmingRemove` dialog with `Remove this key from this browser?`.
   - verify failures: `SecurityPage.tsx` toasts `Verification failed: signature invalid locally and on the X Layer precompile` and `Verification failed on the X Layer precompile: …`.
   - recovery lockout: `RotationPage.tsx` disables `initiateRecovery` while `lockedUntil > now` and shows the remaining time.

Not verified: a browser run **with a real wallet extension or an unlocked PQ key**. The connected-wallet check above used an injected read-only mock provider and no PQ key payload, so the deposit / withdraw / check-in / rotation / recovery button flows and their toasts were checked by reading code and the passing build, not by clicking through them on chain. No mainnet transaction was sent during this pass.

## 8. Demo film

- `docs/demo.mp4` — 85.000 s, 1920×1080, 30 fps, H.264 (High, yuv420p) + AAC-LC 48 kHz stereo, 27,547,803 bytes, ~2.59 Mbps. `ffprobe` confirmed those values; `ffmpeg -v error -i docs/demo.mp4 -f null -` exited 0 with no decode errors.
- `docs/demo-voiceover.mp3` — narration stem: 85.032 s, 48 kHz stereo MP3 (2,041,455 bytes), aligned to picture.
- Content: eight scenes (problem, old way, vault, two gates, onchain proof, SBT and check-in, rotation and recovery, fine print and close). Narration is edge-tts `en-US-AndrewNeural` (+6% rate, −2 Hz); the score and SFX are synthesized in `docs/video/compose/audio.py`. The film's own checks (also in `docs/video/README.md`): −16.0 LUFS integrated, −1.5 dBFS true peak, 0.0 ms VO/picture lag across all 8 scenes (cross-correlation 0.974–0.995), 2,550 frames rendered.
- **What it is not:** a screen recording or a recorded wallet session. Scenes 01–02 are labelled illustrations (the 8.500 OKB balance is not a real account). Live-site visuals in scenes 03 and 08 are 2× PNG captures of the public site pushed in with compositor motion. Scene 04 shows the contract's real `InvalidKey` / `InvalidSignature` errors from the passing Foundry test. Scene 05 lists the nine confirmed transactions from section 5 and the Sourcify exact-match fields. Scene 07 states on screen that finalize-after-delay and the 7-day post-cancel lock are Foundry-tested contract logic.
- Sources: `docs/video/script.md` (narration, timings, on-screen copy), `docs/video/compose/` (`film.html/.css/.js` deterministic stage, `timeline.json`, `render.mjs`, `gen_vo.py`, `audio.py`, `mix.sh`, `capture_site.mjs`), `docs/video/audio/` (per-scene MP3 + word timings), `docs/video/assets/` (site captures, fonts), `docs/video/stills/` (12 stills exported from the delivered MP4). Rebuild steps: `docs/video/README.md`.
- `docs/DEMO_VIDEO_SHOTLIST.md` — the delivered cut's shotlist/EDL plus truth notes (it supersedes the earlier re-take shotlist).
- `docs/DEMO_SCRIPT.md` — earlier 2–3 minute script, kept for reference; not the source of the delivered narration.
- The live-site stills in the film were captured from the public Pages build, so they show the UI before the UX pass in section 7.

## 9. Open items / not verified

- No third-party audit. Contracts are unaudited beta with hard caps.
- The 7-day recovery lockout after a cancel is covered by a Foundry test (`testRecoveryCancelLocksRecoveryForSevenDays`, `warp`) but was not exercised on mainnet.
- No external users beyond the deployer smoke transactions; no user, TVL, revenue or yield claims.
- The section 7 UX pass is not yet on the public Pages URL (needs a push to `feat/pq-vault`); wallet-gated flows were not exercised in a connected-wallet browser run.
- Film is motion graphics + live-site stills with TTS narration, not a screen recording; a human-recorded walkthrough has not been produced.
- Frontend mobile overflow noted in section 6.
- Final hackathon form submission is manual.
