# PQ Vault — Launch Film Shotlist

**Format:** 1920×1080, 30 fps, 84 seconds (hard ceiling 90s).
**Tone:** Calm, premium, security-first. Slow push-ins, deep charcoal UI (the real app is dark with cyan/amber/violet accents), restrained score, crisp lower-case captions.
**Voice:** One narrator, unhurried. ~170 words total. Pause a full beat before the closing line.
**Rule of truth:** Every number, balance, address, and transaction shown must be real and current at record time. No mock TVL, no invented users, no yield claims, no fake failed transactions. Scene 1 is an explicitly labelled re-creation; the rest is captured from the live mainnet app and real terminal output.

## Source assets (all real, from this repo)

| Asset | Value |
|---|---|
| Network | X Layer mainnet, chain ID `196` |
| PQVault | `0xD433724AA55800bAF2cbfB61790db84a79e0E2E7` |
| PQ Saver SBT | `0x88054FADB4573F4e8E8B984a8B2E3aEbB065a1DE` |
| ML-DSA-65 precompile | `0x786C617965720000000000000000000000000100` |
| Register tx | `0xcda38e2ddc2c0d06ada10dce7d0ac3ef6fe86c8d229b3e11b74de962431af421` |
| Deposit OKB tx | `0x0ecf2bc50fa87aa848e214763b21d5f8dd7fee05e9c7c7ae96e9f72c443b2ad7` |
| Check-in tx | `0xb37b8af2119554157e50a21cf63b2aea2ba419fa0cd355f719a40e6a01dcbf6c` |
| Withdraw OKB tx | `0x4bef2f9690e9b6ce408689494bb48e568e2e62be8d33cf76ade3c2c11162ff44` |
| Rotation initiate / cancel | `0xfb51c243f4e35fee8a3e49db3d5c5bd33cc4363aa92d0da857b428ec1e579a7c` / `0x949661a6b964e28257e732af166dc4365f5f7011935531b40fa451fb8a1e3cd8` |
| Recovery initiate / cancel | `0x6ff9b024ddf27522c46ee9e142a598c125102a4c911970b871426aadb1db2188` / `0xc20b20bf6622c49d05fbddb6ba588ea9d27765d2c8c0dd2724f93218e12a7ee2` |
| Contract link | https://www.okx.com/web3/explorer/xlayer/evm/address/0xD433724AA55800bAF2cbfB61790db84a79e0E2E7 |
| Sourcify (exact match) | https://sourcify.dev/server/v2/contract/196/0xD433724AA55800bAF2cbfB61790db84a79e0E2E7 |
| Repo | https://github.com/tejas0111/pq-vault-xlayer |

---

## Scene 1 — Cold open: the stolen key (0:00–0:07, 7s)

- **Visual:** Near-black frame. A generic wallet card (labelled "re-creation" in 10px lower-right) sits centre. An attacker cursor lifts the key icon; the balance counter spins down to zero in 1.5s. No real wallet brand, no real person's address.
- **Narration (exact):** "One stolen EVM key is enough to drain a wallet."
- **On-screen action:** Key icon duplicates → slides off-frame → balance drains → red "0.00" lands on the beat after "drain".
- **Captions / supers:** `One stolen EVM key.` → `Empty wallet.` (bottom-left, white on charcoal; "Re-creation" tag lower-right).
- **Sound:** Low sub hit on "drain"; no music yet.

## Scene 2 — The old way (0:07–0:13, 6s)

- **Visual:** Three quick, flat-illustration cards replace each other on the beat: a seed phrase on paper, a hardware wallet, a "new wallet" arrow. All three resolve into the same single-key glyph.
- **Narration (exact):** "Seed phrases and hardware wallets help. But they still protect a single signing key."
- **On-screen action:** Each card appears with a soft click; the single-key glyph pulses once at the end.
- **Captions / supers:** `Old way: one seed. One signing key.` (lower-third, persists 3s).
- **Sound:** Soft tick per card; music enters at 0:09 as a quiet pulse.

## Scene 3 — Introduce PQ Vault (0:13–0:23, 10s)

- **Visual:** Cut to the live app header on X Layer mainnet. Slow 1.05× push-in on the title and the subtitle. Lower-third slides in with the contract address; small badges sit under it.
- **Narration (exact):** "Meet PQ Vault. A capped OKB and USDT savings vault on X Layer. Withdrawals need your EVM wallet, and a valid ML-DSA-65 signature."
- **On-screen action:** Real header: "PQ Vault — A capped OKB/USDT vault…" then badge strip appears: `X Layer mainnet · chain 196`, `PQVault 0xD433…E2E7`, `Unaudited beta`. On "valid ML-DSA-65 signature", the precompile address `0x786C…0100` types on once.
- **Captions / supers:** `2 factors. 2 signatures. 1 vault.` (centre-lower, 2s, then docks to lower-third). Persistent corner disclosure from here on: `Unaudited beta · no admin · no upgrade · no yield`.
- **Sound:** Music opens slightly; a clean confirmation tone on the title.

## Scene 4 — Key + register (0:23–0:33, 10s)

- **Visual:** Screen capture of the Vault tab, cropped to the left key panel and the action panel so the UI stays legible. Click paths are highlighted with a soft cyan ring (no fake UI).
- **Narration (exact):** "Connect your wallet. PQ Vault creates your ML-DSA key locally, encrypts it in your browser, and registers it onchain."
- **On-screen action:**
  1. `Connect wallet` → wallet picker → connected pill (`Chain 196`).
  2. Type a passphrase (blur the characters) → click `Create key` → fingerprint appears on the key card.
  3. Click `Register key` → success toast → cut to the explorer showing the real register tx `0xcda38e2d…1af421`.
- **Captions / supers:** `Key generated in-browser · AES-256-GCM + scrypt` (appears on "locally"); `Register tx 0xcda38e2d…1af421` (small mono strip under the explorer).
- **Sound:** Two soft UI clicks; music pulse continues.
- **Proof note:** Do not display the passphrase or backup. Show the fingerprint only.

## Scene 5 — Deposit + PQ Saver SBT (0:33–0:43, 10s)

- **Visual:** Same Vault tab, right side. Real small deposit; cut to the explorer for the deposit tx, then back to the app where the SBT pill is now visible.
- **Narration (exact):** "Deposit OKB or USDT. Your first deposit mints a soulbound PQ Saver SBT."
- **On-screen action:**
  1. Enter a small real OKB amount → click `Deposit` → wallet confirm → success toast.
  2. Real `depositOKB` tx opens in explorer: `0x0ecf2bc5…b2ad7` (full hash in description).
  3. Return to app: `PQ Saver SBT minted` pill and updated balances / caps meter. If a USDT deposit is also shown, use a real USDT tx; never stage a balance.
- **Captions / supers:** `First deposit → PQ Saver SBT` / `Soulbound · non-transferable` (secondary line, 2s); `Deposit tx 0x0ecf2bc5…b2ad7`.
- **Sound:** Bright two-note chime on the SBT pill; keep it subtle.

## Scene 6 — Daily ML-DSA check-in (0:43–0:51, 8s)

- **Visual:** Close-up on the check-in row. Click the violet `Daily ML-DSA check-in` button; streak and points increment on screen; quick explorer insert of the real check-in tx.
- **Narration (exact):** "Check in daily with your PQ key to build a streak and points. No monetary value."
- **On-screen action:** Click `Daily ML-DSA check-in` → success toast → `Points` and `streak` chips update → explorer shows `0xb37b8af2…dcbf6c` (one check-in per UTC day, enforced onchain).
- **Captions / supers:** `One check-in per UTC day · streak & points have no monetary value`; `Check-in tx 0xb37b8af2…dcbf6c`.
- **Sound:** Single soft tick; no fanfare (keeps the "no monetary value" line credible).

## Scene 7 — Withdrawal needs both factors (0:51–1:02, 11s)

- **Visual:** Split rhythm. First 4s: real terminal output of `forge test --match-test testWithdrawRejectsWrongKeyInvalidSignatureExpiredAndReplay -vv` showing `InvalidKey` and `InvalidSignature`. Next 7s: live app withdrawal with the EVM wallet confirming and the PQ key signing, then the explorer.
- **Narration (exact):** "Withdraw with the wrong EVM key, or without a valid ML-DSA signature? Rejected. You need the bound wallet and a valid ML-DSA signature, verified by X Layer's precompile."
- **On-screen action:**
  1. Terminal: real Foundry test output lines `InvalidKey` / `InvalidSignature` (do not edit test output; if the terminal line is long, crop to the revert assertions).
  2. App: enter a small real OKB amount in `Withdraw — requires EVM wallet + ML-DSA signature` → `Withdraw` → EVM wallet confirm → success toast showing net amount and 0.25% fee.
  3. Explorer: real `withdrawOKB` tx `0x4bef2f96…62ff44`. Precompile address appears as a mono overlay: `0x786C617965720000000000000000000000000100`.
- **Captions / supers:** `Wrong EVM key → InvalidKey` / `No valid PQ signature → InvalidSignature` (match terminal, 3s); `Both factors → withdraw · 0.25% fee`; `Withdraw tx 0x4bef2f96…62ff44`.
- **Sound:** Dry "rejected" thud on each revert; clean release tone when the withdrawal confirms.
- **Proof note:** Never stage a "failed mainnet transaction" for the camera. The revert evidence is the real test suite; the successful withdrawal is a real mainnet tx.

## Scene 8 — Rotation, recovery, and the lockout (1:02–1:14, 12s)

- **Visual:** Cut to the `Rotation` tab. Three quick, legible beats: normal rotation with 48h countdown → cancel with current PQ key; recovery with 7-day countdown → cancel; then the post-cancel state showing recovery locked for 7 days.
- **Narration (exact):** "Rotate with both keys in 48 hours. Lost your PQ key? Recovery is EVM-only, takes seven days, and your PQ key can cancel it. After a cancel, recovery locks for seven days."
- **On-screen action:**
  1. In step 1 of the Rotation tab, enter a new backup passphrase → click `Generate + download new key backup` → new public key appears (blur any downloaded file path), then click `Initiate normal rotation (EVM + current PQ key)` → `Finalize in: 47h 59m …` countdown appears. Cut to explorer tx `0xfb51c243…e579a7c`.
  2. Click `Cancel with current PQ key` → explorer tx `0x949661a6…e3cd8`. Do not wait 48h on camera; `Finalize` is exercised in Foundry tests with `warp`.
  3. Reuse the new public key, click `Initiate recovery (EVM wallet only)` → `Finalize in: 6d 23h 59m` → explorer tx `0x6ff9b024…b2188`. Click `Cancel with current PQ key` → explorer tx `0xc20b20bf…a7ee2`.
  4. Return to app: a fresh recovery attempt is now unavailable for 7 days (contract `recoveryLockedUntil`), so a stolen EVM key cannot immediately re-arm recovery. Show the real revert/UI state, not a staged error.
- **Captions / supers:**
  - `Normal rotation · EVM + PQ · 48h · cancelable by current PQ key`
  - `Recovery · EVM only · 7d · cancelable by current PQ key`
  - `After cancel: recovery locked 7 days` (bold, 2.5s)
  - `Finalize-after-ETA covered by Foundry tests` (small, 2s)
- **Sound:** Countdown ticks restrained; a firm single lock "clunk" on "locks for seven days".
- **Proof note:** Full rotation/recovery initiate + cancel transactions are real. Finalization after the delay is not waited out on mainnet; say so via the caption and point to the Foundry tests.

## Scene 9 — Close: the one line + contract link (1:14–1:24, 10s)

- **Visual:** Clean end card over a dimmed, blurred still of the vault UI. Title top-left. Closing line large. Below: contract + SBT addresses in mono, contract link + Sourcify + repo. Disclosure lockup bottom.
- **Narration (exact):** "PQ Vault. A stolen EVM key alone cannot drain your savings. Unaudited beta. No yield. Code, tests, and live transactions are onchain."
- **On-screen action:** End card fades in on "PQ Vault." Closing line lands word-by-word on the beat. Addresses and links appear on the final sentence; hold 3s of clean silence/music tail for screenshots.
- **Captions / supers (end card):**
  - **`A stolen EVM key alone cannot drain your savings.`**
  - `PQVault 0xD433724AA55800bAF2cbfB61790db84a79e0E2E7`
  - `PQ Saver SBT 0x88054FADB4573F4e8E8B984a8B2E3aEbB065a1DE`
  - `ML-DSA-65 precompile 0x786C617965720000000000000000000000000100`
  - `Contract + live txs: okx.com/web3/explorer/xlayer/evm/address/0xD433724AA55800bAF2cbfB61790db84a79e0E2E7`
  - `Source + Sourcify + verification: github.com/tejas0111/pq-vault-xlayer`
  - `Unaudited beta · no admin · no upgrade · no yield · caps: 20 OKB / 20,000 USDT · SBT & points have no monetary value`
- **Sound:** Music resolves on "savings", then tails out under the disclosure.

---

## Production checklist

- [ ] Record at 1920×1080, 30 fps minimum; capture the app at 125% browser zoom so labels are readable on mobile.
- [ ] Use only real balances, real positions, and the real smoke tx hashes listed above; refresh chain state immediately before recording.
- [ ] Keep terminal captures unedited (crop only); show `forge test` output and, if included, `pnpm exec tsx scripts/verify-precompile.ts` output (`valid signature: true`, `tampered signature: false`).
- [ ] Blur or omit any passphrase, backup file, private key, seed, or wallet address the owner has not agreed to publish.
- [ ] Burn in `Unaudited beta` from Scene 3 onward; end card carries the full disclosure.
- [ ] Do not claim users, TVL, volume, revenue, yield, or audit status anywhere in VO, captions, thumbnail, or description.
- [ ] Description/pinned comment: full tx hashes (register, deposit, check-in, withdraw, rotation/cancel, recovery/cancel), contract + SBT addresses, repo, Sourcify, verification commands, and the security disclosures from README.
- [ ] Final runtime target 84s; trim pauses (not disclosure text) to stay under 90s.
