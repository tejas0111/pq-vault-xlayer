# PQ Vault — 85s launch film script & edit decision list

**Master:** `docs/demo.mp4` · 1920×1080 · 30 fps · 85.0 s · H.264 (High, yuv420p, CRF 17) + AAC-LC 48 kHz stereo
**Narration only:** `docs/demo-voiceover.mp3` (85.0 s, 192 kbps, aligned to picture)
**Voice:** `en-US-AndrewNeural` via edge-tts, rate `+6%`, pitch `-2Hz`. Word-boundary timestamps from the TTS engine drive every on-screen cue.
**Music/SFX:** original, synthesized in `compose/audio.py` (no third-party samples): D-minor pad bed, soft sub pulse, UI ticks, whooshes, chimes, stamp thunks. Mixed under the VO with sidechain ducking; master −16.0 LUFS integrated, −1.5 dBFS true peak.

**Truth rule:** Every address, hash, block number, test count and quote comes from the real mainnet deployment or the live site. Scenes 1–2 are labelled motion-graphics illustrations. Live-site visuals are PNG captures of https://tejas0111.github.io/pq-vault-xlayer/ taken 2026-12-31 (not a screen recording). Nothing is a mockup of a feature that does not exist.

---

## Timeline

| # | Scene | Picture in → out | Voiceover (starts at) | Narration |
|---|---|---|---|---|
| 01 | The problem | 0:00.0 → 0:05.8 | 0:00.5 | "One stolen wallet key can drain your savings." |
| 02 | The old way | 0:05.8 → 0:11.3 | 0:06.25 | "Seed phrases and hardware wallets help. But they still protect a single signing key." |
| 03 | The vault | 0:11.3 → 0:19.9 | 0:11.85 | "Meet PQ Vault: a capped OKB and USDT savings vault on X Layer, where every withdrawal takes two independent factors." |
| 04 | Two gates | 0:19.9 → 0:35.3 | 0:20.55 | "Your EVM wallet sends the transaction. An ML-DSA-65 key, encrypted in your browser, authorizes it. The vault verifies that signature through X Layer's onchain precompile. Wrong wallet, or a bad signature? Rejected." |
| 05 | Onchain proof | 0:35.3 → 0:48.9 | 0:36.0 | "It's live on X Layer mainnet, verified on Sourcify. Register, deposit, check in, withdraw, rotate, recover: nine real transactions, all confirmed onchain." |
| 06 | SBT & check-in | 0:48.9 → 0:58.0 | 0:49.45 | "First deposit mints a soulbound PQ Saver SBT. Daily ML-DSA check-ins build an onchain streak. No monetary value." |
| 07 | Rotation & recovery | 0:58.0 → 1:12.8 | 0:58.5 | "Keys can be rotated. Normal rotation takes forty-eight hours with both keys. Lost your PQ key? Recovery is EVM-only, takes seven days, and your PQ key can cancel it. After a cancel, recovery locks for seven more days." |
| 08 | Fine print & close | 1:12.8 → 1:25.0 | 1:13.4 | "Unaudited beta. Hard caps. No admin, no upgrade, no yield. PQ Vault: a stolen EVM key alone cannot drain your savings." |

---

## Scene-by-scene (what is on screen and when)

### 01 — The stolen key (0:00.0–0:05.8)
- Dark grid backdrop, crimson glow builds. Left: "One stolen key." (Sans 600) → at 1.84 s "Empty wallet." (Instrument Serif italic, danger red).
- Right: 3D-tilted **illustration** wallet card ("Savings wallet · EVM key only"): 8.500 OKB. At 0.86 s a red "EVM key · Stolen copy" chip lifts out of the card. At 1.70–2.62 s the balance counts 8.500 → 0.000, the lime bar drains to red, the card border turns red, label flips to "Private key copied".
- Persistent on-card tag: `ILLUSTRATION`; caption under headline: `Illustration · re-creation, not a real account`.
- Audio: whoosh on key lift, 0.66 s riser, sub drop on 2.22 s.

### 02 — The old way (0:05.8–0:11.3)
- "Better habits." / "Same single key." (serif italic; "single key." amber). Body: "Seed phrase, hardware wallet, fresh address. Different wrappers, same trust assumption: one key can move everything."
- Three glass cards (Seed phrase, Hardware wallet, New wallet) slide in at 0.50 / 1.34 / 2.08 s, dim as lines draw into a glowing key core ("The only signer") at 3.0 s. Core pulses on "still protect a single signing key" and turns amber: `ONE SIGNING KEY` / `SINGLE POINT OF FAILURE`.
- Audio: ticks per card, low pulse at 4.42 s.

### 03 — Meet PQ Vault (0:11.3–0:19.9)
- Title card: brand mark + "PQ Vault" + `POST-QUANTUM SAVINGS · X LAYER MAINNET`; sub `CAPPED OKB / USDT · TWO INDEPENDENT FACTORS · UNAUDITED BETA`.
- Transitions into a browser-chrome window showing the **live site hero** (`assets/site/hero.png`, captured 2026-12-31 at 2× DPR, inset 1540×866). URL pill `tejas0111.github.io/pq-vault-xlayer`, `● Live site` badge, floating chip `Live site · tejas0111.github.io/pq-vault-xlayer`.
- Slow 5.2% push-in. At 6.15 s local the site's "Withdrawal gate · 2 of 2" card is outlined with a lime highlight and a `2 OF 2 · BOTH REQUIRED` pill, landing on "two independent factors".
- Audio: riser + chime on title, window whoosh, small chime on highlight.

### 04 — Two gates (0:19.9–0:35.3)
- Headline: "Two gates. Both required." Top-right note: `No admin · no upgrade / hard caps · 0.25% exit fee`.
- **Factor 01 · sends** — "EVM wallet sends" (pays gas, submits tx; chip `msg.sender = bound wallet`). Card enters 0.46 s; a `tx · gas paid` packet travels the lime path into the vault, arriving 2.15 s.
- **Factor 02 · authorizes** — "ML-DSA-65 key authorizes" (in-browser, AES-256-GCM + scrypt; chips `pk 1,952 B`, `sig 3,309 B`, `signs action digest`). Card enters 2.82 s; `pk + sig` packet travels 4.45 → 7.15 s.
- Center `AND` node; **PQVault** block `0xD433724AA55800bAF2cbfB61790db84a79e0E2E7`; **X Layer precompile** block `0x786C617965720000000000000000000000000100` (ML-DSA-65 verify) with `verify()` packet and a `valid → 1` return; badge `RETURNS 1 · VALID`.
- Verdict bar states (exact text): `AWAITING BOTH FACTORS` → `VERIFYING THROUGH X LAYER PRECOMPILE…` → `PRECOMPILE RETURNED 1 · ML-DSA-65 SIGNATURE VALID` → `TEST · WRONG EVM WALLET → INVALIDKEY` → `TEST · BAD ML-DSA SIGNATURE → INVALIDSIGNATURE` → stamp **✕ REJECTED** with `WRONG WALLET OR BAD SIGNATURE · NO WITHDRAWAL`.
- The two test states are the real custom errors from `src/PQVault.sol` (`InvalidKey`, `InvalidSignature`) exercised by `testWithdrawRejectsWrongKeyInvalidSignatureExpiredAndReplay` (passes in `forge test`). No failed mainnet transaction is staged.
- Audio: card slides, packet whooshes, receive thumps, scan hum, valid chime, two stamp thunks, sub impact on REJECTED (14.18 s local).

### 05 — Onchain proof (0:35.3–0:48.9)
- Headline: "Live on mainnet." / "Verified onchain." Contract block: `PQVAULT · X LAYER MAINNET · CHAIN 196` + full contract address.
- **Sourcify card** (appears 2.42 s local, chime at 3.25 s): `SOURCIFY · EXACT MATCH`, `MATCH #64445719`, `creationMatch exact_match`, `runtimeMatch exact_match`, `verifiedAt 2026-12-30T20:38:07Z` — values read from `sourcify.dev/server/v2/contract/196/0xD433…E2E7` on 2026-12-31.
- Chips: `12 / 12 Foundry tests`, `4 / 4 app tests`, `Hard caps` (both suites re-run 2026-12-31: 12 passed; 4 passed). Live app URL line. Quote: "Every row is a confirmed mainnet transaction." Source: `rpc.xlayer.tech · chain 196 · checked 2026-12-31`.
- **Transaction ledger** (9 rows, revealed 0.82–2.0 s; each row highlighted in sync with the VO; count pops at 9.1 s):

| # | Action | Call | Hash | Block |
|---|---|---|---|---|
| 01 | Deploy PQVault | contract creation | `0x5c0a6824…a7a72e` | 79,894,028 |
| 02 | Register PQ key | `registerPQKey()` | `0xcda38e2d…1af421` | 79,894,135 |
| 03 | Deposit OKB | `depositOKB()` | `0x0ecf2bc5…3b2ad7` | 79,894,137 |
| 04 | ML-DSA check-in | `checkIn()` | `0xb37b8af2…dcbf6c` | 79,894,140 |
| 05 | Withdraw · EVM + PQ | `withdrawOKB()` | `0x4bef2f96…62ff44` | 79,894,142 |
| 06 | Initiate rotation | `initiateRotation()` | `0xfb51c243…e579a7c` | 79,894,144 |
| 07 | Cancel rotation | `cancelPending()` | `0x949661a6…a1e3cd8` | 79,894,146 |
| 08 | Initiate recovery | `initiateRecovery()` | `0x6ff9b024…1db2188` | 79,894,149 |
| 09 | Cancel recovery | `cancelPending()` | `0xc20b20bf…12a7ee2` | 79,894,152 |

  All nine receipts were fetched from `https://rpc.xlayer.tech` (`eth_getTransactionReceipt`): `status 0x1` for every row. Footer: `9 / 9 CONFIRMED`, `BLOCKS 79,894,028 → 79,894,152`.
- Audio: row ticks, sourcify chime, highlight ticks, riser + warm C-major chime on 9/9.

### 06 — SBT & daily check-in (0:48.9–0:58.0)
- "Proof you showed up." / "Every single day."
- **PQ Saver SBT** card flips in 3D (0.62–1.34 s), sheen sweep, lime border pulse: `PQ SAVER SBT · SOULBOUND RECEIPT TOKEN · SOULBOUND`; "Non-transferable."; "Minted automatically on your first deposit. One per saver, bound to your vault account."; contract `0x88054FADB4573F4e8E8B984a8B2E3aEbB065a1DE`; `First mint · depositOKB tx 0x0ecf2bc5…3b2ad7 · block 79,894,137`.
- **Daily ML-DSA check-in** panel: `ONE PER UTC DAY`; "One signature. Once a day."; 7 schematic day cells (marked `SCHEMATIC`), Today gets a lime check at 5.02 s; `checkIn() tx 0xb37b8af2…dcbf6c · block 79,894,140`.
- Tiles: "Every check-in — Its own PQ-verified tx." and amber "Streak & points — No monetary value. Engagement only. Not tokens, not yield, not redeemable."
- Audio: flip whoosh, F-major chime, day ticks, check chime, amber low thump.

### 07 — Rotation & recovery (0:58.0–1:12.8)
- "Keys leak." / "So keys rotate." Top-right: `Initiate + cancel: real mainnet txs / finalize-after-delay: Foundry tests`.
- **Lane A — Normal rotation** (enters 1.34 s): pill `48 HOURS`; "EVM wallet + current PQ key. The current PQ key can cancel before finalization."; `init 0xfb51c243…e579a7c`, `cancel 0x949661a6…a1e3cd8`. Bar fills 48h timeline (2.04–4.05 s); lime stamp `CANCELED BY CURRENT PQ KEY` at 4.70 s.
- **Lane B — Recovery** (enters 4.98 s): pill `7 DAYS · EVM WALLET ONLY` (pulses on "EVM-only"); "If your PQ key is lost, the EVM wallet alone can start recovery. The current PQ key can still cancel it."; `init 0x6ff9b024…1db2188`, `cancel 0xc20b20bf…12a7ee2`. Bar fills 6.58–9.10 s; stamp at 10.30 s.
- **Lane C — After a recovery cancel** (enters 11.08 s, amber panel): "Recovery locks for 7 days" + `LOCKED`; "A stolen EVM key cannot immediately restart recovery. The lock stops the grief loop; the PQ key stays in control."; hatched lock bar fills 12.2–13.6 s; round lock badge stamps at 12.52 s with a heavier clunk.
- Footer: `Initiate + cancel are real mainnet txs · finalize-after-delay is covered by Foundry tests (warp) · lock prevents re-arming recovery immediately`.
- Audio: lane slides, two bar risers, two stamps, heavy lock clunk at 12.55 s.

### 08 — Fine print, then the close (1:12.8–1:25.0)
- **Phase A (0–5.2 s):** kicker `THE FINE PRINT, UP FRONT`; rows appear on the VO: `01 Unaudited beta.` → `02 Hard caps.` + pills `20 OKB`, `20,000 USDT`, `0.25% exit fee to immutable recipient` → `03 No admin. No upgrade.` → `04 No yield.` (serif italic lime). Right: the live app's Withdrawal Gate card (`assets/site/gate.png`) tilted in 3D, caption `From the live app · withdrawal gate`.
- **Phase B (5.5–12.2 s):** brand lockup; headline builds word-by-word: "A stolen EVM key alone" / "cannot drain your savings." (serif italic lime, underline sweeps at 8.95 s, lands on "savings").
- End card (from 9.15 s, holds to 11.65 s, fades to black by 12.2 s):
  - Tiles: `PQVAULT · CHAIN 196 0xD433724AA55800bAF2cbfB61790db84a79e0E2E7` — "Withdrawal = bound EVM wallet + ML-DSA-65 signature"; `PQ SAVER SBT 0x88054FADB4573F4e8E8B984a8B2E3aEbB065a1DE` — "ERC-5192-style · soulbound · minted on first deposit"; `ML-DSA-65 PRECOMPILE 0x786C617965720000000000000000000000000100` — "Verifies signatures on X Layer mainnet".
  - Links: `LIVE APP tejas0111.github.io/pq-vault-xlayer` · `CODE & TESTS github.com/tejas0111/pq-vault-xlayer` · `VERIFY Sourcify exact match · 12/12 tests`.
  - Disclosure: `Unaudited beta · no admin · no upgrade · no yield · caps 20 OKB / 20,000 USDT · 0.25% withdrawal fee` / `SBT & points have no monetary value · if your EVM key is lost, funds are frozen in v1`.
- Audio: four caveat thumps, transition whoosh, brand chime, riser under the closing line, D-major add9 resolve at 8.9 s local, 2.2 s fade.

---

## Persistent chrome
- From scene 03 onward: brand mark + `PQ Vault / POST-QUANTUM SAVINGS` (top-left) and `● UNAUDITED BETA` pill (top-right). Scenes 01–02 carry only the chapter label top-left (`01 — THE PROBLEM`, `02 — THE OLD WAY`).
- Bottom strip on every scene: left `X LAYER MAINNET · CHAIN 196 · PQVAULT 0xD433…E2E7`, right `NO ADMIN · NO UPGRADE · NO YIELD`; thin lime progress line along the bottom edge.

## Swapping in a re-capture
1. Re-run `compose/capture_site.mjs` (Playwright, 1920×1080 viewport, DPR 2) → `docs/video/assets/site/hero.png`, `gate.png` and the reference shots.
2. Re-generate narration if the script changes: `compose/gen_vo.py` (edge-tts, word boundaries saved to a sidecar) — if cue times move, update the hard-coded cue constants in `compose/film.js` and the cue list in `compose/audio.py`.
3. `compose/render.mjs frames` → frames, `compose/audio.py` + the four ffmpeg commands in `compose/mix.sh` → audio, then mux (see `docs/video/README.md`).
