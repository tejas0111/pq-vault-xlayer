# PQ Vault — Launch Film Shotlist (delivered cut)

**Master:** `docs/demo.mp4` — 1920×1080, 30 fps, 85.0 s, H.264 High/yuv420p (CRF 17) + AAC-LC 48 kHz stereo.
**Narration stem:** `docs/demo-voiceover.mp3` — 85.0 s, 192 kbps, aligned to picture.
**Voice:** edge-tts `en-US-AndrewNeural`, rate `+6%`, pitch `-2Hz`. Word-boundary timestamps from the TTS engine time every on-screen cue.
**Look:** near-black ink, bone type, lime signal accent, Instrument Sans / Instrument Serif italic / JetBrains Mono (same families as the live site). 3D-tilted cards, perspective push-ins, grain, restrained motion. No purple gradients, no stock footage.
**Music/SFX:** original score synthesized in `docs/video/compose/audio.py` (Drone/pad bed + soft sub pulse + UI ticks, whooshes, chimes, stamp thunks), sidechain-ducked under the VO. Master: −16.0 LUFS integrated, −1.5 dBFS true peak.
**Editable sources, full EDL and rebuild steps:** `docs/video/` (`script.md`, `compose/`, `audio/`, `assets/`, `stills/`).

**Rule of truth:** every address, hash, block number, test count and quote comes from the real mainnet deployment, the live site, or `forge`/`vitest` output re-run on 2026-12-31. Scenes 01–02 are labelled illustrations. Live-site visuals are 2× PNG captures of the live app, pushed in with compositor motion (not a screen recording). No users, TVL, volume, revenue, audit status or yield are claimed anywhere.

## Source assets (all real)

| Asset | Value |
|---|---|
| Network | X Layer mainnet, chain ID `196`, RPC `https://rpc.xlayer.tech` |
| PQVault | `0xD433724AA55800bAF2cbfB61790db84a79e0E2E7` |
| PQ Saver SBT | `0x88054FADB4573F4e8E8B984a8B2E3aEbB065a1DE` |
| USDT | `0x1E4a5963aBFD975d8c9021ce480b42188849D41d` |
| ML-DSA-65 precompile | `0x786C617965720000000000000000000000000100` |
| Sourcify | `match: exact_match`, `creationMatch: exact_match`, `runtimeMatch: exact_match`, `matchId: 64445719`, `verifiedAt: 2026-12-30T20:38:07Z` (read 2026-12-31) |
| Test suites | `forge test` → 12 passed / 0 failed; `vitest run src/lib/{mldsa,digest,vault}.test.ts` → 4 passed (re-run 2026-12-31) |
| Caps / fee | 20 OKB + 20,000 USDT hard caps; 0.25% withdrawal fee to immutable recipient; no admin, no upgrade, no yield |

### Confirmed mainnet transactions (receipts via `eth_getTransactionReceipt`, 2026-12-31)

All nine returned `status 0x1`.

| Action | Call | Hash | Block |
|---|---|---|---|
| Deploy PQVault | contract creation | `0x5c0a6824697d528137d79cae3dc5da946a00aff53b6140512935e1d2d3a7a72e` | 79,894,028 |
| Register PQ key | `registerPQKey()` | `0xcda38e2ddc2c0d06ada10dce7d0ac3ef6fe86c8d229b3e11b74de962431af421` | 79,894,135 |
| Deposit OKB (first deposit → SBT) | `depositOKB()` | `0x0ecf2bc50fa87aa848e214763b21d5f8dd7fee05e9c7c7ae96e9f72c443b2ad7` | 79,894,137 |
| ML-DSA check-in | `checkIn()` | `0xb37b8af2119554157e50a21cf63b2aea2ba419fa0cd355f719a40e6a01dcbf6c` | 79,894,140 |
| Withdraw (EVM + PQ) | `withdrawOKB()` | `0x4bef2f9690e9b6ce408689494bb48e568e2e62be8d33cf76ade3c2c11162ff44` | 79,894,142 |
| Initiate normal rotation | `initiateRotation()` | `0xfb51c243f4e35fee8a3e49db3d5c5bd33cc4363aa92d0da857b428ec1e579a7c` | 79,894,144 |
| Cancel rotation | `cancelPending()` | `0x949661a6b964e28257e732af166dc4365f5f7011935531b40fa451fb8a1e3cd8` | 79,894,146 |
| Initiate recovery | `initiateRecovery()` | `0x6ff9b024ddf27522c46ee9e142a598c125102a4c911970b871426aadb1db2188` | 79,894,149 |
| Cancel recovery | `cancelPending()` | `0xc20b20bf6622c49d05fbddb6ba588ea9d27765d2c8c0dd2724f93218e12a7ee2` | 79,894,152 |

Links: app https://tejas0111.github.io/pq-vault-xlayer/ · repo https://github.com/tejas0111/pq-vault-xlayer · Sourcify https://sourcify.dev/server/v2/contract/196/0xD433724AA55800bAF2cbfB61790db84a79e0E2E7 · explorer https://www.okx.com/web3/explorer/xlayer/evm/address/0xD433724AA55800bAF2cbfB61790db84a79e0E2E7

---

## Shotlist

| # | Time | Scene | Picture (what is actually on screen) | Narration (VO starts) |
|---|---|---|---|---|
| 01 | 0:00.0–0:05.8 | **The problem** | Dark grid, crimson glow. "One stolen key." → serif red "Empty wallet." 3D illustration wallet card (8.500 OKB → 0.000, bar drains, red border, "Private key copied"). Key chip lifts out of the card at 0.86 s. Labels: `ILLUSTRATION`, `re-creation, not a real account`. Chapter top-left `01 — THE PROBLEM`. Sub drop on 2.22 s. | "One stolen wallet key can drain your savings." (0.5 s) |
| 02 | 0:05.8–0:11.3 | **The old way** | "Better habits." / "Same single key." Three cards — Seed phrase, Hardware wallet, New wallet — slide in on ticks, lines converge into a glowing key core ("The only signer") that turns amber: `ONE SIGNING KEY` / `SINGLE POINT OF FAILURE`. | "Seed phrases and hardware wallets help. But they still protect a single signing key." (6.25 s) |
| 03 | 0:11.3–0:19.9 | **The vault** | Title lockup (brand mark + "PQ Vault" + `POST-QUANTUM SAVINGS · X LAYER MAINNET`) → browser-window frame with the live site hero (2× capture), URL pill, `● Live site`, floating chip. 5.2% push-in. At 6.15 s local the site's "Withdrawal gate · 2 of 2" card is outlined in lime with a `2 OF 2 · BOTH REQUIRED` pill. Chrome (`PQ Vault`, `UNAUDITED BETA`) appears at 1.2 s local. | "Meet PQ Vault: a capped OKB and USDT savings vault on X Layer, where every withdrawal takes two independent factors." (11.85 s) |
| 04 | 0:19.9–0:35.3 | **Two gates** | "Two gates. Both required." Factor 01 (EVM wallet sends, `msg.sender = bound wallet`) and Factor 02 (ML-DSA-65 key authorizes, `AES-256-GCM + scrypt`, `pk 1,952 B`, `sig 3,309 B`) joined by `AND`, feeding PQVault `0xD433…E2E7` and the X Layer precompile `0x786C…0100`. Packets: `tx · gas paid`, `pk + sig`, `verify()`, `valid → 1`. Verdict bar: awaiting → verifying → `PRECOMPILE RETURNED 1 · ML-DSA-65 SIGNATURE VALID` → `TEST · WRONG EVM WALLET → INVALIDKEY` → `TEST · BAD ML-DSA SIGNATURE → INVALIDSIGNATURE` → **✕ REJECTED** stamp with impact + shake. | "Your EVM wallet sends the transaction. An ML-DSA-65 key, encrypted in your browser, authorizes it. The vault verifies that signature through X Layer's onchain precompile. Wrong wallet, or a bad signature? Rejected." (20.55 s) |
| 05 | 0:35.3–0:48.9 | **Onchain proof** | "Live on mainnet." / "Verified onchain." Contract address. Sourcify card with the real exact-match fields. Chips `12 / 12 Foundry tests`, `4 / 4 app tests`, `Hard caps`. Live app URL. Nine-row transaction ledger with real short hashes + block numbers (table above), each row highlighted on the beat; count pops `9 / 9 CONFIRMED`, `BLOCKS 79,894,028 → 79,894,152`. "Every row is a confirmed mainnet transaction." | "It's live on X Layer mainnet, verified on Sourcify. Register, deposit, check in, withdraw, rotate, recover: nine real transactions, all confirmed onchain." (36.0 s) |
| 06 | 0:48.9–0:58.0 | **SBT & check-in** | "Proof you showed up." / "Every single day." PQ Saver SBT card flips in 3D, sheen sweep: "Non-transferable.", minted on first deposit, one per saver, SBT contract + `First mint · depositOKB tx 0x0ecf2bc5…3b2ad7 · block 79,894,137`. Check-in panel: "One signature. Once a day.", 7 schematic day cells (labelled `SCHEMATIC`), Today checked; `checkIn() tx 0xb37b8af2…dcbf6c · block 79,894,140`. Amber tile: "No monetary value." | "First deposit mints a soulbound PQ Saver SBT. Daily ML-DSA check-ins build an onchain streak. No monetary value." (49.45 s) |
| 07 | 0:58.0–1:12.8 | **Rotation & recovery** | "Keys leak." / "So keys rotate." Lane A Normal rotation (48 hours pill, EVM + current PQ key, init/cancel hashes, bar fills, `CANCELED BY CURRENT PQ KEY` stamp). Lane B Recovery (7 days · EVM wallet only pill pulses, init/cancel hashes, bar fills, stamp). Lane C amber `AFTER A RECOVERY CANCEL`: "Recovery locks for 7 days", hatched bar fills, round lock badge stamps with heavy clunk. Footer notes finalize-after-delay is covered by Foundry tests. | "Keys can be rotated. Normal rotation takes forty-eight hours with both keys. Lost your PQ key? Recovery is EVM-only, takes seven days, and your PQ key can cancel it. After a cancel, recovery locks for seven more days." (58.5 s) |
| 08 | 1:12.8–1:25.0 | **Fine print & close** | Phase A: "Unaudited beta." · "Hard caps." + `20 OKB` / `20,000 USDT` / `0.25% exit fee to immutable recipient` · "No admin. No upgrade." · "No yield."; live-app Withdrawal Gate card tilts at right ("From the live app"). Phase B: brand lockup; "A stolen EVM key alone" / "cannot drain your savings." built word-by-word; underline sweep. End card from 9.15 s: three address tiles (PQVault, SBT, precompile), links (live app, code & tests, Sourcify exact match · 12/12 tests), full disclosure line. Fade to black 11.65–12.2 s. | "Unaudited beta. Hard caps. No admin, no upgrade, no yield. PQ Vault: a stolen EVM key alone cannot drain your savings." (73.4 s) |

**Persistent chrome:** from scene 03 — brand mark + `PQ Vault / POST-QUANTUM SAVINGS` top-left, `● UNAUDITED BETA` pill top-right; bottom strip `X LAYER MAINNET · CHAIN 196 · PQVAULT 0xD433…E2E7` / `NO ADMIN · NO UPGRADE · NO YIELD`; 3px lime progress line along the bottom edge.

---

## Truth & compliance notes

- **Scene 01 illustration:** 8.500 OKB is a made-up illustration, tagged `ILLUSTRATION` on the card and `re-creation, not a real account` under the headline; the VO is generic ("One stolen wallet key can drain your savings").
- **Scene 04 failure cases:** `InvalidKey` and `InvalidSignature` are the real custom errors in `src/PQVault.sol`, exercised by the passing Foundry test `testWithdrawRejectsWrongKeyInvalidSignatureExpiredAndReplay`. The verdict bar labels them `TEST · …`. No failed mainnet transaction is staged.
- **Scene 05:** all hashes, block numbers and the Sourcify fields are real and were re-read on 2026-12-31. Shortened hashes are elisions of the full hashes in the table above.
- **Scene 06:** "One per saver" / "bound to your vault account" match `_mintSbtIfNeeded` + `PQVaultSBT.mint` (one balance unit per address). The day strip is explicitly `SCHEMATIC`; no user streak count is claimed.
- **Scene 07:** initiate + cancel transactions are real; finalize-after-delay and the post-cancel 7-day lock are contract behaviour covered by Foundry tests with `warp` (stated on screen and in the footer).
- **Disclosure:** `UNAUDITED BETA` is burned into every scene from 03 onward; the end card carries the full disclosure (unaudited beta, no admin, no upgrade, no yield, caps, fee, SBT/points have no monetary value, v1 EVM-key-loss freeze).
- **No fabricated metrics:** no user counts, TVL, volume, revenue, audit claims or yield appear anywhere in picture, narration, title, or metadata.

## Production checklist (as delivered)

- [x] 1920×1080, 30 fps, 85.0 s master H.264 + AAC; plays in `ffprobe`/`ffmpeg` and browser players (`+faststart`).
- [x] Narration stem exported separately (`docs/demo-voiceover.mp3`), aligned to picture, 192 kbps.
- [x] Live-site stills captured 2026-12-31 at 2× DPR (`docs/video/assets/site/hero.png`, `gate.png`), plus reference captures of the vault lower section, Security and Docs tabs.
- [x] All nine mainnet receipts + Sourcify record re-verified; both test suites re-run (12/12, 4/4).
- [x] No `forge test` output was edited; test assertions are paraphrased on screen as verdict states and labelled as tests.
- [x] Editable sources, timeline, narration script, voiceover segments and word timings stored under `docs/video/`.
- [x] Burned-in `Unaudited beta` from scene 03 onward; full disclosure on the end card.
- [x] Representative stills exported to `docs/video/stills/` (poster, title, proof ledger, reject state, end card).
