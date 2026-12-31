# RESEARCH — X Layer × Pump.fun "Post-Quantum Season" (Build X Series)

Researcher: background research subagent. Research window: **2026-12-31 11:32–12:00 UTC** (`date -u` → Thu Dec 31 11:53:28 UTC 2026).
Deadline: **2027-01-06 23:59 UTC** → **~6.1 days** left at time of writing.
Project: PQ Vault (`/home/tejas/Downloads/pq-vault`), contract `0xD433724AA55800bAF2cbfB61790db84a79e0E2E7` (v2), live app https://tejas0111.github.io/pq-vault-xlayer/.

Scope: (1) re-verify event rules/rubric/submission, (2) competitive scan of X Layer PQ projects and of what a winning Build X submission looks like, (3) verified free "human-sounding" TTS options + a concrete voice recommendation, (4) five high-impact product/UX upgrades for the "commercialization" and "user & onchain activity" criteria (no faked metrics).

Fact labels used below: **[V]** = verified this session from a primary source or live chain/RPC; **[R]** = reported/secondary source (cited, not independently verified); **[A]** = assumption/inference.

---

## 1. Event rules, criteria and submission — re-verified 2026-12-31

Primary source: https://web3.okx.com/xlayer/build-x-series (fetched 2026-12-31 11:33 UTC; text identical in substance to `docs/brief.md`).

### 1.1 What the page says today

| Item | Text on official page (2026-12-31) | Change vs `docs/brief.md`? |
|---|---|---|
| Title / co-host | "X Layer × Pump.fun: Post-Quantum Ecosystem Hackathon"; "co-hosted by X Layer and Pump.fun" | No |
| Window | Dec 30, 2026 – Jan 6, 2027, 23:59 UTC (listed under Build X Series → "Post-Quantum Season") | No |
| Deadline | Register **and submit** via the registration form "by January 6, 2027, 23:59 UTC" | No |
| Prizes | 100,000 USDT: 1st 70,000 / 2nd 20,000 / 3rd 10,000 (1 winner each) | No |
| Winners | "judged by the X Layer team, with winners announced on January 7, 2027" | No |
| Registration form | https://forms.gle/gqpuhsQB2zLU67A39 (same ID as brief) | No |
| Telegram | https://t.me/+-7ouB60aYig2MmM1 | No |
| FAQ: video | "It's not required, but we recommend a short demo showing the problem your project solves, its core features and how it applies post-quantum capabilities." | No |
| FAQ: existing projects | "Yes, but you must complete substantial new development during the event and clearly describe what was added" | No |
| Terms #5 | "The official X Layer team will assess entries based on commercial potential, user and onchain activity, post-quantum value, and completeness and user experience… **Only work completed during the Event will be judged.**" | No |
| Terms #10 | Plagiarism / fabricated functionality or data / judging manipulation → disqualification | No |
| Terms #2/#13 | Deadline Jan 6, 2027 23:59 UTC; organizer may amend rules/schedule, changes published on the Event page | No |
| Form behaviour | "You can update your entry anytime until then." | No |

### 1.2 Requirements (verbatim bullets, 2026-12-31)

1. "Projects must be built on X Layer mainnet, with a working build and reproducible verification steps."
2. "Any direction is welcome. We encourage ideas that address real user needs, and you may build on existing projects or tools."
3. "Your project description must include a **project overview, team information, target users and business model, and how your project applies post-quantum capabilities, along with transaction links or contract addresses**. A demo video is recommended."
4. "Existing projects are eligible but must complete substantial new development during the event and describe what was added."
5. "Individuals and teams are welcome. The hackathon runs fully online."
6. "Register and submit your project through the registration form by January 6, 2027, 23:59 UTC."

### 1.3 Judging criteria (verbatim, unchanged)

| # | Criterion | Official wording | Implication for us |
|---|---|---|---|
| 1 | **Level of commercialization** | "A clear target audience, a viable business model and a credible path to long-term operation." | Listed first. Three independent judges scored this 3/10. This is the priority. |
| 2 | **User and onchain activity** | "Real user growth and retention, along with onchain engagement and activity on X Layer." | Second. "Real" is used twice; fabricated metrics = disqualification risk (Terms #10). |
| 3 | **Post-Quantum Integration** | "The degree of integration with X Layer mainnet's post-quantum capabilities, including the use of its post-quantum SDK and **innovative experiences built around OKX Wallet's upcoming post-quantum upgrade, SBTs, and other ecosystem features**." | Our strongest score (6–8/10). Only criterion that names a specific integration target we do not yet touch: OKX Wallet's PQ upgrade. |
| 4 | **Completeness and user experience** | "Whether core features work and key user flows run smoothly." | 4–7/10. Cheapest points to recover. |

Plus, before scoring: "**all entries will undergo an initial eligibility and technical review.** Qualifying projects will be evaluated against the following criteria". So a broken/ambiguous build can be filtered out before scoring; a clear "reproduce in 3 commands" block and a working public URL are gate-level items.

### 1.4 Beyond prizes (why commercialization wording matters)

> "Beyond prize money, standout projects will have the opportunity to join the X Layer **Super Nova** program and receive ongoing support, including one-on-one technical mentorship from the X Layer team, **integration support across OKX Wallet and DEX**, marketing exposure, and connections to leading Web3 investors."

**[A]** The organizers are selecting for teams/products they can plug into OKX Wallet and X Layer DeFi. A submission whose commercial path is "a single capped vault with a 0.25% exit fee" reads as non-investable. One that shows a productized, multi-vault distribution model with real on-chain fee flow reads as a Super Nova candidate.

### 1.5 Submission form — important operational findings

- The short link `https://forms.gle/gqpuhsQB2zLU67A39` resolves (HTTP 302) to `https://docs.google.com/forms/d/e/1FAIpQLScmgGG2Mx3zlSnIxs5eNzHQbJXXQtMYoux4pfBUTfgLi2n0vA/viewform?usp=send_form` **[V]**, but every automated fetch (curl with browser UA, webfetch, and a real headless Chromium session) is redirected to **`accounts.google.com` "Sign in to continue to Google Forms"** **[V, tested 11:50 UTC]**. The form requires a signed-in Google account; its field list **cannot be read without logging in** (GAP).
- **Action for lead:** open the form in a signed-In browser well before the deadline, capture the exact field list/limits, and submit early (edits are allowed until deadline). Do not leave this to the last hour; unknown required fields are the highest-probability avoidable failure.
- The page's requirements already tell us four things the form will almost certainly ask for: overview, **team information** (current `docs/SUBMISSION_COPY.md` has a short "Solo builder" section — keep/strengthen it), target users + business model, PQ integration + contract addresses/tx links. Prepare a ~200–250-word description + 6–10 links that map to those five headings.
- **Pump.fun:** named as co-host in the overview only. No Pump.fun requirement, tool, prize, or judging mention appears in the requirements, FAQ, criteria, or terms **[V]**. Do not contort the product to attach to Pump.fun; at most one sentence of positioning ("launch proceeds from Pump.fun-style tokens can be parked in a PQ vault").
- **No community-vote / leaderboard mechanic** is listed for PQ Season (unlike TapeOut Accelerate, which had a public token-weighted vote at https://web3.okx.com/xlayer/hackathon-voting) **[V]**. Only the X Layer team scores. Optimise for the written submission + film + repo, not for a voting campaign.

### 1.6 Checklist to re-verify on Jan 6 (before submitting)

```bash
date -u
curl -sL https://web3.okx.com/xlayer/build-x-series | grep -oE 'January 6, 2027|70,000 USDT|forms\.gle/[A-Za-z0-9]+' | sort -u
curl -s -o /dev/null -w '%{http_code}\n' https://tejas0111.github.io/pq-vault-xlayer/
cast code 0xD433724AA55800bAF2cbfB61790db84a79e0E2E7 --rpc-url https://rpc.xlayer.tech | wc -c
curl -s https://sourcify.dev/server/v2/contract/196/0xD433724AA55800bAF2cbfB61790db84a79e0E2E7 | head -c 200
```
Plus: open the Google Form signed in, confirm fields, paste links, submit.

---

## 2. Competitive scan — X Layer post-quantum landscape (2026-12-31)

### 2.1 Direct and adjacent competitors (all live-checked or cited 2026-12-31)

| Project / source | What it is | Live status (evidence) | Why it matters to PQ Vault | Our edge / what they do better |
|---|---|---|---|---|
| **Lattice** — https://xlattice.tech/ | "Post-quantum asset vaults on X Layer. Every withdrawal will need two signatures: your wallet's and a post-quantum one." OKB + ERC-20; ML-DSA-65 key generated on-device; holder benefits (fee discount, governance, treasury tools, buybacks). | **Pre-launch.** "Vaults are in development and open after the $LATTICE launch." "Can I deposit today? Not yet." Contract "Published at launch". Site cites a test call accepted by the X Layer verifier at block 79,539,244 (~Dec 26) and 234,464 gas estimate. **[V — site text 2026-12-31]** | This is the **same product thesis**, announced with a token-first launch and a polished explainer. A judge comparing two "two-signature vaults on X Layer" will see theirs as "backed by a token, vault imminent" and ours as "live now." | **We are live on mainnet today** with verified source + real txs; no token needed to use it. They have a better token/distribution story and investor-style narrative; their FAQ admits no key recovery at all (lost PQ key = locked forever). Our rotation/recovery is a real feature gap in their design. Risk: if Lattice ships vaults during the event window they will beat us on "activity"; check their site daily (and their posted contract once published). |
| **VECT** — https://vect.fun/ , https://qbounty.fun/ | PQ launchpad: every launch carries one ML-DSA-65 permit verified on X Layer; FAQ/guide pages; plus **QBOUNTY**, a live bounty escrow whose "post-quantum challenge" pays only for an ML-DSA-65 forgery accepted by the precompile. | **Live.** QBOUNTY page (2026-12-31): escrow contract `0x4335D41Af6b6ff76038D08D1a9B3845Db1ab08D4` (verified), holds **1.24 OKB + 11.1M $QBOUNTY**, paid out **0.63 OKB** to date; precompile-verified at block #79,826,966 **[V]**. Notably praised by OKX Wallet/X Layer builder Zakk on X (Dec 26, per quantumcrypto.dev) **[R]**. | The ecosystem's apparent favourite. Shows real on-chain value flow (escrow, payouts, token) and deep PQ precompile use. | They are a launchpad (their risk is token/launch quality); we are a savings vault. We can borrow their **"verify it yourself in the browser"** pattern (QBOUNTY runs 100% client-side, no wallet needed to check a signature) — see upgrade U4. |
| **QFun** — https://qfun.fun/docs/en.html | PQ token launchpad on X Layer using ERC-4337 smart accounts + ML-DSA-65 signatures; source-verified `PQAccountFactory` `0xddE71c7f524084C06573e3B70eeadF6A5115DF5D`; docs explicitly document trust model. | **Live.** Docs (2026-12-31) describe X Layer gas paid by connected wallet → `EntryPoint.handleOps` → PQ account verifies → executes. Platform token launched ~Dec 30 ("QFun 平台币正式启航", @qfun_xlayer) **[R, mirror]**; a social post claims first QFun token reached ~$200K — **unverified**. | The most polished PQ-account stack; a natural integration/comparison point. | Their accounts have a fixed key hash (no documented rotation/recovery of the PQ key). QFun accounts + PQ Vault as a two-key savings layer is a possible partnership story (U5 stretch). |
| **PQ20** — https://pq20.org/ | ML-DSA-65 inscription standard, 21,000 capped supply, minted using the precompile; marketplace with 5% seller fee. | **Minted out** (Dec 28: 21,000/21,000 reached; resales active). cove.trade stats for Dec 28: **4,831 sales, 4,267 distinct IDs, 2,726 txs, 295.61 OKB volume**, median 0.0603 OKB/sale (https://www.cove.trade/learn/pq20-price-and-fees). Cum. ~19,404 txs by Dec 29 (AiCoin) **[R]**. | The activity benchmark in this ecosystem. It is also the user base most likely to understand PQ keys (and most likely to hold OKB profits worth locking). | We cannot (and should not) fake PQ20-scale volume. Target PQ20/QFun/QINX traders as the launch audience for "lock trading profits behind a PQ key." |
| **QINX / Quinx** | Second PQ inscription mint; SLH-DSA scheme. | Minted out 21,000 alongside PQ20; together they generated **49,350 calls to the ML-DSA-65 precompile on Dec 23**, delaying L1 data publication by up to 3,104 blocks / 128 MB (https://ethresear.ch/t/a-dos-with-no-attacker-two-inscription-mints-left-x-layer-128-mb-behind/26545; https://onchainbeat.com/news/2026/12/okx-s-x-layer-fell-52-minutes-behind-in-inscription-rush) **[R]** | Proves the mainnet precompile works at high volume — and that pure mint traffic drives activity scores. | Don't build a mint. |
| **Official OKX PQ stack** (PQ smart accounts, PQSBT, EIP-7702 upgrades) | Factory smart accounts, EoaPolicy + one-click upgrade path, "post-quantum identity SBT". | Mainnet verifiers live since Dec 23 (block 79,229,500) **[R, PQ Tracker/quantumcrypto]**. quantumcrypto.dev (28 Dec): **4,495 Factory wallets, 3,062 PQSBT mints, 838 ECDSA-disabled EIP-7702 accounts — ~99% of new wallets/mints from batch wallets** **[R]**. PQSBT contract `0xb6cfcef7bfa347e9976d2a22eec6b8e48002db04` (source unverified). PQ Tracker (31 Dec): still "one-click upgrades in OKX Wallet … no release date" **[V]**. | The rubric explicitly rewards experiences built around "OKX Wallet's upcoming post-quantum upgrade" and "SBTs". | See U5: detect and celebrate PQ-upgraded wallets, position the vault as the second independent key on top of an upgraded wallet. Do not claim OKX partnership or that the wallet upgrade has shipped. |
| **X-key Labs** — https://xkeylabs.org/quantum | "Quantum-safe signatures · X-key" — page for switching an X Layer wallet to a PQ key; same-address, keep coins. | Site live 2026-12-31; unclear if independent or ecosystem-affiliated **[V — page exists]**. | Another team attacking the "upgrade my wallet" narrative. | Different job (whole wallet vs. specific savings). |
| **Adjacent, other chains** — Stacks PQ vault (testnet, 2026-12-21: https://www.stacks.co/blog/stacks-post-quantum-vault-testnet), Bitcoin Cash **PQVault** (mainnet since 9 Dec 2026: https://blockexplorer.cash/blog/pqvault-post-quantum-bitcoin-cash-vault), LatticeVault PQ (QRL/Base toolkit, unrelated: https://latticevaultpq.com/) | Two-key "withdrawal needs wallet key + PQ key" vaults exist elsewhere. | Stacks: testnet only. BCH PQVault: mainnet with Schnorr + SLH-DSA. | The *idea* is not novel globally; **the first live two-key PQ vault on X Layer** is the claim we can actually defend. Also note the name collision: "PQVault" on Bitcoin Cash means search results for our name are shared. | Keep claims precise: "First live PQ two-factor savings vault on X Layer" (not "world first"). We have rotation/recovery + a browser key vault they do not advertise. |

### 2.2 What a winning X Layer Build X submission looks like (prior editions)

| Evidence | What it shows |
|---|---|
| **Ignix** won AI Season 1st place (https://x.com/xlayerofficial/status/2092248797653213281, Aug 25 2026; 102 teams). Judges' description: "universal launch platform for AI-agent assets, RWA-backed tokens, and community assets… links **revenue and backing to issuance**, uses **reusable Vault templates**, and **locks launch controls onchain**." | Winners combine a usable live product, a revenue mechanic tied to onchain flows, reusable primitives, and verifiable onchain control — not a demo. |
| **TapeOut Accelerate** (Dec 23, https://x.com/XLayerOfficial/status/2135736191693545652; mirror http://xitter.cf/XLayerOfficial/status/2135736191693545652): **300+ submissions**, 11 winning teams, 100k USDT. Evaluated on "**user value, innovation, ecosystem integration, product readiness and user experience**." 1st: EmberWorld (live DeWeb action game with a paid pass, https://x.com/EmberWorldX; pass 0.088 OKB); 2nd included TAPELIQUID (DEX with live markets + token), LingxiPet, TapeAIAgent, tapexo_app, spongemochi; 3rd included TapeLaunch, TapeUP, TapeFruitfly etc. | Scale of competition is high (300+), winners are **working products with paying users/onchain volume**. Product readiness (a usable build, not a deck) is decisive. |
| Public complaint about TapeOut results (HarryM, Dec 28, https://sopilot.net/zh/x/2137485288096313357) alleging some winners were asset-issuance plays with poor secondary performance. | **[R, opinion]** Community sensitivity to "token-first" wins. For PQ Season, a no-token, live, security-first product is a *differentiated* story judges can defend. Do not launch a token to chase activity; emphasize real usage and verifiability. |
| PQ Season context: QFun launched a platform token Dec 30; VECT has live PQ launches + escrowed bounty; Lattice is pre-token/pre-launch with a two-signature vault; PQ20/QINX did 49k precompile calls in a day. | The field splits into **launch/token plays** (high activity, low product depth) and **safety vaults** (high product depth, pre-launch). The winning slot for us: the only safety product that is **live, provable and has a real business path**. |

### 2.3 Our measured baseline (this is the commercialization problem, in numbers)

Read directly from X Layer mainnet RPC `https://rpc.xlayer.tech` via `cast call` at ~2026-12-31 11:45 UTC (block 79,948,607) **[V]**:

| On-chain read | Value | USD (OKB = $91.87, CoinGecko simple price, 11:50 UTC) |
|---|---|---|
| `totalOkb()` | 0.001 OKB | ≈ $0.09 |
| `totalUsdt()` | 0 | $0 |
| `accruedFeesOkb()` | 0.0000025 OKB | ≈ $0.0002 |
| `accruedFeesUsdt()` | 0 | $0 |
| `feeRecipient()` | 0x2e421d2f1CFffEcD0C13bfF645778ED04DEC41eC | — |
| `sbt()` | 0x88054FADB4573F4e8E8B984a8B2E3aEbB065a1DE | — |
| Contract code | present (v2) | — |
| Live app https://tejas0111.github.io/pq-vault-xlayer/ | HTTP 200 (1.66 s) | — |

**Hard-cap math:** `MAX_OKB_TVL = 20 ether`, `MAX_USDT_TVL = 20_000e6`, `FEE_BPS = 25` (0.25%), immutable `feeRecipient`, no admin.
Even in the fantasy where both global caps fill and every depositor exits once, lifetime fee revenue = 0.25% × (20 OKB + 20,000 USDT) = **0.05 OKB + 50 USDT ≈ $54.59**. That is why judges wrote "economically dead on arrival" / "not a business at caps." **No wording change fixes this; the cap/fee/multi-vault design has to.**

Also: v2's 3 ex-judge scores were commercialization 3/3/3, activity 2/2/3, PQ 7–8, completeness 4–7 (avg ~4.6/10) — see `docs/PROGRESS.md`, `docs/checkpoint-2.md`.

### 2.4 Search limits (recorded)

- https://xlattice.tech/ and https://qbounty.fun/ are JS SPAs; full text obtained via search-engine caches/rendered indexing, not direct DOM. No on-chain contract exists yet for Lattice to audit. VECT's full app was not exercised.
- X/Twitter content was read through mirrors (xitter.cf / instalker / aggregators), not logged-in X; engagement counts not independently verified.
- QFun token price/market cap claims come from a single social post — unverified.
- The Google submission form's fields are behind Google sign-in — not readable here.
- `cast logs` over the vault's full history timed out on the public RPC (range limit); per-user counts were not enumerated. Only aggregate storage reads above are quoted.
- No comprehensive public list of PQ Season entries exists yet; the competitor set above is what public search surfaces as of Dec 31. There may be unannounced entries.

---

## 3. Free "real human voice" TTS — verified working now

### 3.1 Environment verified this session **[V]**

- `/tmp/ttsenv/bin/edge-tts` **7.4.3** installed (pip `edge-tts`); `--list-voices` works; network to the Microsoft Edge speech endpoint is reachable from this machine.
- `/usr/bin/ffmpeg` and `/usr/bin/ffprobe` present. `loudnorm` filter works.
- Synthesis is a little slow to start (~10–30 s) and a few voice IDs failed intermittently (`en-US-AndrewMultilingualNeural` returned rc=1 once) → synthesize per-voice with a retry, verify duration with `ffprobe`.
- Output format: MP3, 24 kHz, mono, 48 kbps. Raw loudness measured on a sample: **−19.5 LUFS integrated, −2.8 dBTP, LRA 1.6 LU** → needs normalisation, not raw use.

### 3.2 Measured samples (identical 28-word / 146-char script, `--rate`/`--pitch` as shown)

Script: "Post-quantum security is not a feature you bolt on later. It is the floor your savings should stand on. PQ Vault is live on X Layer mainnet today."

| Voice (personality per `--list-voices`) | Flags | Duration | Effective WPM | Verdict |
|---|---|---|---|---|
| **en-US-AndrewNeural** — Male, "Warm, Confident, Authentic, Honest" | `--rate=-4% --pitch=-2Hz` | 9.408 s | 178.6 | Best fit for premium launch narration; slightly brisk at −4%. |
| en-US-AndrewNeural | `--rate=-8% --pitch=-2Hz` | 9.792 s | 171.6 | Good. |
| **en-US-AndrewNeural** | `--rate=-12% --pitch=-2Hz` | 10.248 s | **163.9** | **Recommended**: calm, confident, still moving. |
| en-US-BrianNeural — Male, "Approachable, Casual, Sincere" | `--rate=-4% --pitch=-2Hz` | 9.696 s | 173.3 | Friendly alternative; less authoritative. |
| en-US-AvaMultilingualNeural — Female, "Expressive, Caring, Pleasant, Friendly" | `--rate=-4% --pitch=-2Hz` | 10.848 s | 154.9 | Best female pick tested; warm. |
| en-US-ChristopherNeural — Male, "Reliable, Authority" (News) | `--rate=-4% --pitch=-2Hz` | 11.568 s | 145.2 | Too news-anchor; slow/formal. |
| en-US-AndrewMultilingualNeural | same | failed rc=1 | — | Skip (same voice family as AndrewNeural anyway). |

Personalities are Microsoft's own descriptors from `edge-tts --list-voices` (en-US has 18 voices; en-IE Connor, en-IN Prabhat, en-NG etc. also available). Note: `--list-voices` printed only Hollie/Oliver for en-GB, yet a synthesis with **en-GB-RyanNeural** succeeded (106 KB MP3; 17.76 s on a longer earlier test script), so the voice list in this CLI build is incomplete — always test-synthesise before relying on a voice. `en-GB-RyanNeural` (British male) is a reasonable alternate if a UK voice suits the brand better.

### 3.3 Recommendation (specific, copy-paste ready)

**Primary voice: `en-US-AndrewNeural`, `--rate=-12%`, `--pitch=-2Hz`, `--volume=+0%`.** Target 160–165 wpm reads as "calm, confident product narrator." At 164 wpm: **60 s ≈ 155–165 words; 80 s ≈ 210–220 words; 90 s ≈ 235–245 words** (this 28-word sample was 146 characters → ~5.2 chars/word, so 80 s ≈ ~1,150 characters).
Alternates if a line reads oddly: `en-US-BrianNeural` at −8% (more casual/sincere) or `en-US-AvaMultilingualNeural` at −4% (female).

```bash
# One file per scene keeps timing controllable and gives SRT caption cues for free.
V="en-US-AndrewNeural"; R="-12%"; P="-2Hz"
/tmp/ttsenv/bin/edge-tts -f scene1.txt -v "$V" --rate="$R" --pitch="$P" \
  --write-media s1.mp3 --write-subtitles s1.srt
# verify it really produced audio, then normalise + resample for the final mix
ffprobe -v error -show_entries format=duration -of default=nw=1 s1.mp3
ffmpeg -y -i s1.mp3 -af "loudnorm=I=-16:TP=-1.5:LRA=11" -ar 48000 -ac 1 s1.wav
# …concat scenes (with 0.25–0.4 s gaps) and mux against the picture:
ffmpeg -y -i film.mp4 -i voice.wav -c:v copy -c:a aac -b:a 192k -ar 48000 -ac 2 \
  -shortest final.mp4
```

Production settings that matter more than the voice:
- Write short sentences (≤20 words), one idea each; spell out numbers ("twenty thousand USDT"), say "M L D S A sixty-five" only once, then "post-quantum signature".
- Synthesize per scene (5–8 chunks), not one 80-s blob, so a bad line is a 10-second redo and captions align. `--write-subtitles` emits WordBoundary SRTs — use them for the burn-in captions.
- Voice −16 LUFS integrated, −1.5 dBTP; music bed ~−26 to −28 LUFS under voice, duck 6–9 dB; 48 kHz stereo AAC 192 kbps; H.264 1080p30, yuv420p, faststart.
- Keep `docs/` sources: `narration.txt`, per-scene `*.mp3`, `*.srt`, and the ffmpeg command (reproducible, editable).

**Would a premium voice be "more human"?** Andrew at −12% is very good but it is still clearly TTS-adjacent on long sentences. Two ways to close the gap: (a) write conversational short clauses with contractions (the TTS prosody is better on these), (b) splice a real human read of just the 2 opening/closing lines if the team can record them on a phone in a quiet room (optional; don't block on it).

### 3.4 Other free options (evaluated, not needed if edge-tts works)

| Option | License / cost | Why consider | Why not (now) |
|---|---|---|---|
| **edge-tts** (Microsoft Edge read-aloud voices) | free, no key; unofficial client of Microsoft's online service | Verified working here; 18 en-US neural voices; SRT output; fast. | Network-dependent; not an SLA/licensed production voice — fine for a hackathon film, say "neural voiceover" honestly. |
| **Kokoro-82M** (https://huggingface.co/hexgrad/Kokoro-82M) | Apache-2.0, runs locally (~82M params; ONNX/`kokoro-onnx` or pip `kokoro`) | Very natural, fully offline, no ToS ambiguity; `am_michael`/`af_heart` are strong. | Not installed here; CPU speed varies; another setup step in the critical path. Good fallback if network to Microsoft is flaky on render day. |
| **Piper** (https://github.com/OHF-Voice/piper1-gpl, MIT) | free, local ONNX, fast on CPU (`en_US-ryan-high`, `en_US-lessac-high`) | Deterministic, no network, tiny. | More "assistant-y"/flat than Edge neural or Kokoro; Latin-language prosody weaker. |
| Coqui XTTS-v2 | **non-commercial** CPML license | voice cloning, expressive | License unsuitable for a commercial-looking launch asset; heavy. Skip. |
| gTTS / espeak | free | trivial | Robotic. Defeats the purpose. Skip. |

---

## 4. Five product/UX upgrades to raise "commercialization" and "user & onchain activity" (no faked metrics)

Design rules for all five: every number shown must be read from mainnet; no invented users, TVL, revenue or testimonials; anything that isn't live yet is labelled as roadmap. All five are scoped to ship by **Jan 4** so Jan 5–6 are reserved for re-verification, film, submission.

Priority order (impact × feasibility): **U1 → U2 → U3 → U4 → U5**, with a hard decision gate on Jan 2 for any contract change (U1/U2 need a v3 deploy; U3–U5 are frontend/scripts only).

### U1 — "PQ Vault for Communities": kill the cap ceiling and ship the revenue path (commercialization + activity)

**Why (evidence).** Current max lifetime fee at both global caps ≈ **$54.59**; actual accrued fees **0.0000025 OKB**; TVL **0.001 OKB** (§2.3). Judges' strongest and most repeated objection is "not a business at caps" / "economically dead on arrival" / "economically dead". The pitch says "future: yield share, white-label vaults" — a judge cannot verify a roadmap, only a deployed contract. Meanwhile the contract is already permissionless (`constructor(address _feeRecipient)`, immutable fee recipient, no admin), so "white-label" is technically almost free — it just isn't packaged, priced, or visible.

**What to build.**
1. **v3 economics (small, mechanical contract change):** keep 0.25% exit fee and no admin, but (a) raise the flagship caps to a meaningful beta ceiling, e.g. **200 OKB + 100,000 USDT** (~$118k at $91.87/OKB) with per-account cap (e.g., 50 OKB / 25,000 USDT) so one user cannot drain the global beta limit; (b) replace the single global cap with `vaultCap(okb, usdt)` and `accountCap(okb, usdt)`; (c) expose an on-chain **`totalFeesAccrued`** view (already `accruedFeesOkb/Usdt`) and show it live in the UI footer as "Fees accrued on mainnet: X OKB · Y USDT → fee recipient 0x2e42…" — the fee mechanism, visible, even while tiny; honest caption "beta volume".
2. **`PQVaultFactory` (new, ~80 lines):** `createVault(name, okbCap, usdtCap, communityFeeRecipient)` deploys a fresh `PQVault` whose fee recipient is a minimal `FeeSplitter` (community share e.g. 85% / protocol share 15% → PQ Vault treasury). Emit `VaultCreated(vault, community, feeRecipient, splitBps)`; expose `vaultCount()` / `vaults(i)`. Use the existing `PQVaultSBT` for all vaults (mint-on-first-deposit keyed by account) to avoid new NFTs. Verify factory + one created vault on Sourcify.
3. **App:** a **"Communities"** tab (5th tab) listing vaults read from factory events: name, community address, token, TVL read on-chain, lifetime fees accrued, link to explorer + `?vault=0x…` deep link. Every `?vault=` URL configures the app for that vault (config already uses `VITE_VAULT_ADDRESS`; make it runtime-overridable). A "Create a community vault" wizard (name, caps within a safe max, your fee recipient) that calls the factory and finishes with a shareable URL. Add a short "Business model" block on the page in plain numbers: flagship 0.25% exit fee; community vaults 0.25% with 15% of fees to the protocol; no deposit fee; no token; fees accrue on-chain to the addresses above.
4. **Prove it, don't describe it:** deploy **one real community vault on mainnet** (e.g., "PQ20 Savers" or a partner community's treasury vault) with its own fee recipient; deposit a small real amount; record the create/verify/deposit txs. That single example turns "future white-label" into "live, here is vault #1."

**Judge-verifiable proof:** factory address (Sourcify), community vault address, `VaultCreated` tx, community vault TVL/fee reads, Communities page listing. **Honest unit economics on the page (label assumptions):** at full old caps, 1 exit → $55 lifetime. At $1M TVL and 2 exits/yr → $5,000/yr; at $10M → $50,000/yr; at $25M → $125,000/yr gross at 0.25%, plus 15% of community-vault fees. State what must be true (audit → cap lift → distribution). That is a "credible path to long-term operation" instead of "future yield share".

**Effort/risk:** L. Contract + tests + Sourcify + app + docs + one live vault ≈ 1.5–2 builder-days if nothing else slips. **Decision gate Jan 2**: if the v3/factory isn't tested and on mainnet by end of Jan 2, ship U3–U5 only and keep v2; do not touch addresses late. If v3 ships, regenerate every doc/packet/demo link in one sweep (old v2 txs in docs will confuse judges).

**Alternate if no contract change is allowed:** keep v2 and do factory-free "community deployments" with a one-command `forge create` + `?vault=` support and document that communities keep 100% of the 0.25%. Cheaper but the protocol earns nothing, so commercialization gains less.

### U2 — Onchain referral fee-share + "Founding Saver" league (activity, growth, retention)

**Why.** Activity is the lowest score (2–3). Real growth for a 1,000-user-in-a-week product has to come from people who already have PQ keys (PQ20/QINX/QFun/VECT/PQ20-marketplace traders and their Telegram groups) plus incentives for early users to invite them. Current daily check-in gives "points (no monetary value)" — judges explicitly discounted that. A referral with a real, on-chain economic reward is not gamification; it is the fee split.

**What to build (v3, small).**
- `registerPQKey(..., address referrer)` adds `referrer` to `Account` (optional, zero address allowed). Rules: `referrer != msg.sender`; referrer must already have a registered key **and** a nonzero deposit at the time of the referee's *withdrawal* for the share to be paid.
- On `withdraw*`: fee = 25 bps as today; **5 bps (20% of the fee) is credited to `referrer`'s `referralRebate` balance**, claimable via a tiny `claimRebate(token)` function (or simpler: paid directly on withdrawal if referrer ≠ 0 and still registered — one transfer, fewer states; choose direct-pay and test for reentrancy/CEI). Fee recipient keeps 20 bps. No rebate if no referrer.
- App: `?ref=0x…` link capture (stored locally until registration), "Invite" panel showing your link, how many people you referred (from logs/registry — or just your rebate balance read on-chain), and lifetime rebate earned (on-chain). Every number links to a tx.
- **Leaderboard from chain, no backend:** `scripts/leaderboard.ts` using viem `getLogs` in chunked ranges (public RPC; 10k-block windows; the deploy block is 79,894,028) → `docs/leaderboard.json` + a page rendering "Founding Savers (first 25 registered)", "Longest current check-in streak", "Top referrers by rebate paid". Each row links to the account address and the registration/check-in tx. Label the snapshot time/block. Regenerate by `pnpm leaderboard` and commit.
- Anti-sybil: self-referral blocked; rebate only on real withdrawals (so fake sign-ups earn nothing); optionally require the referrer's deposit to be ≥ 0.005 OKB. Also cap the number of referees per referrer that earn a rebate (e.g., 50) if trivial to implement.

**Judge-verifiable proof:** two live addresses (referrer, referee) with register + withdraw txs showing the rebate transfer; leaderboard rows all linking to txs. **Effort:** M (contract change bundled with U1's v3; ~0.5–1 day for UI + script).

### U3 — "First deposit in 60 seconds" onboarding rebuild (completeness + conversion → real activity)

**Why.** Completeness 4–7/10; every extra step before the first real deposit costs real users during a 6-day window. Current Vault tab requires connect → create PQ key with passphrase → back up → register (tx) → deposit (tx), with no stepper, no resume, no amount presets. (`VaultPage.tsx` is 1,018 lines; `app/src/config.ts` is the only config.)

**What to build (frontend only).**
- One **stepper** at the top of the Vault tab with a persistent state machine: `No wallet → Wallet connected → PQ key created → Backed up → Registered → First deposit → Protected`. Persist progress in localStorage (encrypted vault file stays local, as today). On load, read the on-chain `accounts(address)` and jump to the correct step (handles "already registered" and resume after refresh).
- Step copy in plain words: "Step 1 of 4 · Create your post-quantum key (stays on this device)"; "Step 2 · Save your recovery kit" with a download button + a required checkbox; "Step 3 · Register the key (1 signature, ~0.0002 OKB gas)"; "Step 4 · Make your first deposit".
- **Deposit presets** + trader framing: [0.5 OKB] [1 OKB] [5 OKB] and "Lock 25% / 50% / 100% of my OKB" (reads wallet balance; rounds down, respects remaining cap). Headline above the form: "Lock your trading profits where a stolen wallet key can't move them."
- **Fee transparency**: under every withdraw input show "You receive 0.995 OKB · fee 0.0025 OKB (0.25%) → fee recipient"; before first deposit show "No deposit fee. 0.25% only when you withdraw." Show remaining capacity ("This beta vault can still accept X OKB / Y USDT").
- **Empty/revert/error states**: pre-flight checks for cap exceeded, key not registered, key locked, recovery lock active; show the revert reason; never a success toast until the receipt is `success` (already fixed once — keep a regression test).
- **Mobile pass**: at 390 px the stepper must fit without horizontal scroll; test the full flow in a real phone-sized viewport.
- Remove/soften any dead or duplicate controls you touch; keep the existing rotation/recovery UI reachable from the stepper ("Already protected? Rotate or recover →").

**Judge-verifiable proof:** 60-second screen recording of a fresh wallet from zero to first deposit with a timer visible; before/after step count (e.g., "11 actions → 4 actions"). **Effort:** M (frontend only; no contract risk).

### U4 — "Verify it yourself" page + Proof-of-Protection share card (trust → distribution → activity)

**Why.** The product's core claim — "a stolen EVM key alone cannot withdraw" — is invisible until someone reads Solidity. VECT's QBOUNTY already ships "runs 100% in your browser, no wallet needed, verify a signature" (a pattern the ecosystem visibly likes), and the judges must reproduce/verify. Two asset types are missing: a thing a sceptic can check in 10 seconds, and a thing a user wants to share after their first deposit (distribution is the only way to get real users in the remaining days).

**What to build (frontend only; reuses `app/src/lib/mldsa.ts`, `digest.ts`, `abi.ts`).**
- **`/verify` view (no wallet needed):** pre-loaded with the 6 existing proof txs plus the latest 5 `Withdrawn`/`CheckedIn` events; the user can paste any vault tx hash. The page: fetches the receipt + tx input via `publicClient`, decodes `withdrawOKB/USDT` or `checkIn` args (pk, sig, amount, deadline) and the tx sender, recomputes the digest in the browser (same code the contract uses), and calls the ML-DSA-65 precompile by `eth_call` with `pk||sig||digest`. Renders a three-line verdict: "Wallet factor: tx sender 0x… must equal the account owner ✓/✗"; "Post-quantum factor: ML-DSA-65 signature accepted by precompile 0x786c…0100 ✓/✗/RPC error"; "Amount moved: 0.20 OKB to 0x…". Distinguish "invalid" from "could not check (RPC error)".
- **"Proof of Protection" card:** after a successful deposit, registration or 7-day streak, render a 1200×630 PNG client-side (canvas) with the amount (or "amount hidden"), the vault name, block number, short tx hash + QR to the explorer tx, the line "Withdrawals need my wallet and my ML-DSA-65 key", and the site URL. Buttons: Download image · Copy post ("I locked 0.5 OKB behind a post-quantum signature on X Layer. Withdrawals need both my wallet and my ML-DSA-65 key. Verify the tx: …") · Open in X. Add the same image as `og:image` for shared links.
- Also add a **"Try the verification without a wallet"** call-to-action on the Security tab.

**Judge-verifiable proof:** `/verify?tx=<withdrawal tx>` returns "ML-DSA-65 accepted ✓" for a real mainnet withdrawal; tamper the `sig` by one byte in the URL or dev console → "invalid ✗". This is a killer 10-second demo beat: "Don't trust our app. Here is the signature check run live against X Layer's precompile." **Effort:** S–M (1 day; highest demo value per line of code).

### U5 — "PQ-ready wallet" detection + OKX Wallet upgrade positioning (PQ integration + timely narrative)

**Why.** The PQ criterion explicitly names "innovative experiences built around OKX Wallet's upcoming post-quantum upgrade, SBTs, and other ecosystem features." Star Xu posted (Dec 27) that OKX Wallet "will start rolling out one-click upgrades next week" (i.e., this week: https://x.com/star_okx/status/2137062485274263928; coverage: https://signalxnews.com/news/okx-wallet-nang-cap-hau-luong-tu-mot-cham-tuan-toi-x-layer-2026-12-27?lang=en). X Layer's roadmap lists Phase 3 as "OKX Wallet upgrade … Send your first post-quantum transaction after upgrading to claim the post-quantum identity SBT" ([V] on the PQ page). As of Dec 31 the consumer wallet flow had not publicly shipped and PQ Tracker still shows "no date set" — so this is "upcoming", and our copy must say so.

**What to build (frontend + copy; no contract change).**
- On wallet connect, run `eth_getCode(address)`: if the code starts with the EIP-7702 delegation designator `0xef0100`, show a chip **"PQ-upgraded wallet detected (EIP-7702)"** plus an explainer: "Your wallet key can now be post-quantum. PQ Vault adds an **independent second key** that never leaves this device, plus 48-hour key rotation and a 7-day recovery the PQ key can veto — so one compromised key still can't move your savings." If not upgraded, show a neutral note: "This wallet still signs with ECDSA. Until you upgrade it, PQ Vault's second key is the factor a stolen wallet key cannot bypass." Test the detector against one known upgraded address (e.g., 0xebd77ed7e86e8825a7fd91a9c7899a1c3f877f98 cited by quantumcrypto.dev as an upgraded account) and a normal EOA. Label unknown code as "Unknown contract wallet — not supported" rather than guessing.
- **Copy pass across site + submission + film:** one sentence on the "2026–27 window" framing: "X Layer turned on PQ signature verification on Dec 23, and OKX Wallet's one-click PQ upgrade rollout is scheduled to begin this week. Even upgraded wallets hold everything behind a single key, and most apps still accept classic keys. PQ Vault adds the second, independent key and time-locked recovery in the meantime." Keep it factual (no claim the wallet upgrade has shipped, no claim of OKX partnership; cite Star Xu's Dec 27 post if a date is given).
- Optional stretch (only if U1–U4 are done and tested): accept ERC-1271 smart-account wallets as the vault owner so a **QFun/OKX PQ smart account can own a PQ Vault** — two independent PQ keys, one per factor. High novelty, but new contract logic + audit surface; do not attempt after Jan 3.
- Do **not** claim or imply official OKX affiliation. Refer to the PQSBT only as context ("OKX's post-quantum identity SBT"), not something we integrate (its contract is source-unverified and ~99% batch-minted per quantumcrypto.dev).

**Judge-verifiable proof:** connected upgraded wallet shows the chip (screenshot + the `eth_getCode` result); the chip links to the explorer's post-quantum label explanation. **Effort:** S (detector + copy), stretch is L.

### GTM that must accompany the product (activity cannot be coded)

Real users in 6 days come from distribution and personal onboarding, not features. After U1–U4 ship: (1) finish the ≤90 s 1080p film with the edge-tts narration and demo the `/verify` page live; (2) one launch post on X with the Proof-of-Protection card + `@XLayerOfficial` and a link; (3) post the same 3-line invitation + film in the X Layer hackathon Telegram (https://t.me/+-7ouB60aYig2MmM1), PQ20 / QFun / VECT / Quinx communities, and any X Layer builder groups the lead is in; (4) personally walk 10–20 real people through the 60-second flow with small real amounts (0.05–0.5 OKB) and keep their addresses/txs in `docs/USERS.md` (address + registration tx + deposit tx + check-in tx — public chain data only); (5) ask those users for a check-in on day 2–3 (retention evidence); (6) put the resulting numbers (unique addresses, txs, streaks, TVL, fees accrued) in the submission with links. If only 8 real users appear, report 8 — that is still the difference between "2/10" and "6/10" on activity because every row is verifiable.

### What not to do

- No token, airdrop or "points have value" hints to manufacture activity (Terms #10 fabrication risk + the public backlash against issuance-first wins in TapeOut).
- No fake TVL/users/revenue, no screenshots of numbers not reproducible from chain, no invented testimonials.
- No claiming OKX partnership, "audited", "first in the world", or that OKX Wallet's upgrade has shipped.
- Don't ship a subscription/payment flow or a Substack-style `yield` feature in 5 days; don't rename the product.
- Don't start a contract change after Jan 3; a half-migrated address set across docs/demo/packet costs more points than any feature gains.

---

## 5. Raw notes / sources

### 5.1 Primary sources consulted (URLs)

Event & rules: https://web3.okx.com/xlayer/build-x-series · https://forms.gle/gqpuhsQB2zLU67A39 (→ Google Form `1FAIpQLScmgGG2Mx3zlSnIxs5eNzHQbJXXQtMYoux4pfBUTfgLi2n0vA`; sign-in required) · https://t.me/+-7ouB60aYig2MmM1 · https://web3.okx.com/explorer/x-layer/evm/post-quantum · https://web3.okx.com/learn/x-layer-post-quantum-verifiable · https://web3.okx.com/xlayer/hackathon-voting (TapeOut vote mechanic, for contrast only) · https://web3.okx.com/help/okx-wallet-announcement-on-post-quantum-address-identification-in-x-layer-explorer

PQ status: https://pqtracker.xyz/chains/x-layer/ (checked 31 Dec 2026) · https://pqtracker.xyz/updates/x-layer-pq-verifiers-mainnet-confirmed-2026-12-23 · https://www.quantumcrypto.dev/news/2026-12-22-okx-wallet-xlayer-explorer-pq-label-mainnet-flags-off/ · https://www.quantumcrypto.dev/coins/x-layer · https://github.com/okx/xlayer-reth/releases/tag/v0.0.8.2 · https://github.com/okx/xlayer-sdk (issue #2 open, no reply, 26 Dec — reported by quantumcrypto.dev) · https://x.com/star_okx/status/2137062485274263928 (Dec 27 one-click rollout "next week") · https://signalxnews.com/news/okx-wallet-nang-cap-hau-luong-tu-mot-cham-tuan-toi-x-layer-2026-12-27?lang=en · https://x.com/XLayerOfficial/status/2135683767448858902 (mainnet verifiers live Dec 23)

Competitors: https://xlattice.tech/ · https://vect.fun/ · https://vect.fun/app/guide/security · https://qbounty.fun/ (escrow `0x4335D41Af6b6ff76038D08D1a9B3845Db1ab08D4`, token `0x152519FF1871d38710a738d712aaC93fDb423f4C`) · https://qfun.fun/docs/en.html (factory `0xddE71c7f524084C06573e3B70eeadF6A5115DF5D`) · https://pq20.org/ · https://www.cove.trade/learn/pq20-price-and-fees · https://www.cove.trade/learn/pq20-inscriptions-x-layer · https://ethresear.ch/t/a-dos-with-no-attacker-two-inscription-mints-left-x-layer-128-mb-behind/26545 · https://onchainbeat.com/news/2026/12/okx-s-x-layer-fell-52-minutes-behind-in-inscription-rush · https://xkeylabs.org/quantum · https://latticevaultpq.com/ (unrelated) · https://www.stacks.co/blog/stacks-post-quantum-vault-testnet · https://blockexplorer.cash/blog/pqvault-post-quantum-bitcoin-cash-vault · https://www.aicoin.com/en/article/565126 (PQ20 24h/cumulative snapshot) · https://instalker.org/qfun_xlayer (QFun platform token post, ~Dec 30)

Prior winners: https://x.com/xlayerofficial/status/2092248797653213281 (Ignix, AI Season 1st, 102 teams) · https://x.com/XLayerOfficial/status/2135736191693545652 (TapeOut Accelerate winners, 300+ submissions; mirror http://xitter.cf/XLayerOfficial/status/2135736191693545652) · https://sopilot.net/zh/x/2137485288096313357 (participant complaint, opinion) · https://x.com/EmberWorldX · https://ignix.bot/x_campaign

TTS: https://pypi.org/project/edge-tts/ (v7.4.3 installed in `/tmp/ttsenv`) · https://huggingface.co/hexgrad/Kokoro-82M · https://github.com/OHF-Voice/piper1-gpl

Our chain baseline commands (rerun before submission):
```bash
RPC=https://rpc.xlayer.tech; V=0xD433724AA55800bAF2cbfB61790db84a79e0E2E7
for s in "totalOkb()(uint256)" "totalUsdt()(uint256)" "accruedFeesOkb()(uint256)" "accruedFeesUsdt()(uint256)" "feeRecipient()(address)" "sbt()(address)"; do
  echo "$s = $(cast call $V "$s" --rpc-url $RPC)"; done
cast block-number --rpc-url $RPC        # 79,948,607 at 2026-12-31 ~11:45 UTC
curl -s 'https://api.coingecko.com/api/v3/simple/price?ids=okb&vs_currencies=usd'   # {"okb":{"usd":91.87}}
```

### 5.2 TTS test artifacts

`/tmp/ttstest/` — `s1.txt` (28-word script), `a.mp3` (Andrew −4%: 9.408 s, −19.5 LUFS / −2.8 dBTP), `andrew-8%.mp3` (9.792 s), `andrew-12%.mp3` (10.248 s), `b.mp3` (Brian −4%: 9.696 s), `en-US-AvaMultilingualNeural.mp3` (10.848 s), `en-US-ChristopherNeural.mp3` (11.568 s), `en-GB-RyanNeural.mp3` (106 KB, longer earlier script), `en-US-AndrewMultilingualNeural.mp3` (0 bytes — failed).

### 5.3 Open items for the lead (ranked)

1. Open the Google Form signed in and capture every required field + limit; submit early; keep updating until Jan 6 23:59 UTC.
2. Decide by **Jan 2** whether v3 (caps + factory + referral) ships. If yes, reserve Jan 2–3 for contract + Sourcify + one community vault + full link sweep. If no, ship U3/U4/U5 and keep v2; accept a lower commercialization ceiling and lean on the business-model page + film.
3. Record the new narrated film with `en-US-AndrewNeural --rate=-12% --pitch=-2Hz`, ≤90 s, showing the 60-second flow and the `/verify` page.
4. Run a real outreach block (X + Telegram + 10–20 personal onboardings) and log address/tx evidence in `docs/USERS.md`.
5. Re-verify the event page and form on Jan 6; make sure every doc/packet/film points at the same addresses.
