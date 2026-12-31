# PQ Vault — launch film sources

Everything needed to inspect or rebuild the 85-second launch film that ships as `docs/demo.mp4` (narration-only stem: `docs/demo-voiceover.mp3`).

| Path | What it is |
|---|---|
| `script.md` | Final narration, scene timings, on-screen copy, proof sources, persistent chrome |
| `compose/timeline.json` | Single source of truth for scene start / duration / VO offset / chapter label |
| `compose/film.html`, `film.css`, `film.js` | The film itself: 1920×1080 DOM stage, deterministic `window.__seek(t)` (seconds → pixels, no CSS transitions) |
| `compose/capture_site.mjs` | Playwright capture of the live app (hero, gate card, Security/Docs references) |
| `compose/render.mjs` | Playwright frame/still renderer (CDP JPEG capture, multi-worker) |
| `compose/gen_bg.py`, `compose/bg.png` | Baked backdrop: ink, 72px grid with radial falloff, lime/bone glows, vignette, grain (one static bitmap so frames don't re-rasterize CSS masks/blends) |
| `compose/gen_vo.py` | edge-tts narration generator (`en-US-AndrewNeural`, `+6%`, `-2Hz`) with word-boundary timings |
| `audio/s1.mp3 … s8.mp3`, `audio/vo_words.json` | Per-scene narration + word timestamps used to place cues |
| `compose/audio.py` | Places VO on the 85.0 s timeline and synthesizes the original score + SFX bed (numpy only, no samples) |
| `compose/mix.sh` | VO stem → MP3, sidechain duck + mix, linear loudness trim, H.264/AAC mux |
| `assets/site/` | Live-site captures (2026-12-31, 1920×1080 @ 2× DPR) used in scenes 03 and 08: `hero.png`, `gate.png`; plus `vault-lower.png`, `security.png`, `security-lower.png`, `docs.png` reference shots. Produced by `compose/capture_site.mjs` |
| `assets/fonts/` | Instrument Sans (500–700 + 500 italic), Instrument Serif, JetBrains Mono — the same families the site loads from Google Fonts (OFL) |
| `stills/` | Representative frames from the final 30 fps render (the same frames encoded into `docs/demo.mp4`): poster, end card, proof ledger, reject state, etc. |

## What is real vs. illustrated

- **Live-site visuals** are PNG screenshots of https://tejas0111.github.io/pq-vault-xlayer/ (Vault tab hero + Withdrawal Gate card), captured with Playwright on 2026-12-31. They are stills pushed in with compositor motion, not a screen recording.
- **Scenes 01–02** are motion-graphics illustrations (labelled `ILLUSTRATION` on the card and `re-creation, not a real account` under the headline). The 8.500 OKB balance is not a real account.
- **Scene 04** diagrams the documented flow. `InvalidKey` / `InvalidSignature` are the contract's real custom errors (`src/PQVault.sol`), shown as Foundry test verdicts; no failed mainnet tx is faked.
- **Scene 05** ledger: nine confirmed mainnet transactions. Receipts were read from `https://rpc.xlayer.tech` on 2026-12-31: all `status 0x1`, blocks 79,894,028 → 79,894,152. Sourcify fields were read from `sourcify.dev/server/v2/contract/196/0xD433…E2E7` (`match: exact_match`, `matchId 64445719`, `verifiedAt 2026-12-30T20:38:07Z`). Test counts (12/12 Foundry, 4/4 app) were re-run on 2026-12-31.
- **Scene 06**: SBT contract `0x88054FADB4573F4e8E8B984a8B2E3aEbB065a1DE`; "minted on first deposit, one per saver" matches `_mintSbtIfNeeded` + `PQVaultSBT.mint`. The 7-day strip is labelled `SCHEMATIC`.
- **Scene 07**: initiate + cancel hashes are real; finalize-after-delay and the 7-day lock are contract logic covered by Foundry tests (`warp`), stated on screen.
- **Music/SFX** are original, synthesized in `audio.py`; narration is edge-tts. No stock footage or third-party audio.

## Rebuild

Prerequisites: Python 3 with numpy + Pillow, Node 24 + Playwright (Chromium), ffmpeg/ffprobe, edge-tts. The original build ran Playwright from `/tmp/pw` and used `/tmp/pqfilm` as scratch.

```bash
cd docs/video/compose

# 1. narration (writes ../audio/s*.mp3 + vo_words.json). Re-run only if text changes.
python3 gen_vo.py

# 2. backdrop
python3 gen_bg.py

# 3. frames. ESM resolves Playwright from the script's folder, so run a copy from the Playwright project:
cp render.mjs /tmp/pw/render_film.mjs
cd /tmp/pw
FILM_HTML="$OLDPWD/film.html" node render_film.mjs frames /tmp/pqfilm/frames 4      # 2,550 JPEGs, f_00000…f_02549
#    stills for review instead:  FILM_HTML=… node render_film.mjs stills /tmp/pqfilm/stills 12.0 26.4 45.5 83.5

# 4. audio bed + VO placement
cd - >/dev/null && PQFILM_TMP=/tmp/pqfilm python3 audio.py

# 5. mix + mux (writes docs/demo-voiceover.mp3 and docs/demo.mp4)
PQFILM_TMP=/tmp/pqfilm bash mix.sh
```

Notes:
- `film.js` carries the scene table and cue times inline (duplicated from `timeline.json`); `audio.py` reads `timeline.json` and `gen_vo.py` holds the narration text. If narration is regenerated with different word timings, update the cue constants in `film.js` and the SFX cue list in `audio.py`.
- `render.mjs` needs `FILM_HTML` to point at the absolute path of `film.html` when the script is copied into another folder (relative assets resolve from `film.html`).
- Rendering 2,550 frames took 834 s (~14 min) at 4 workers on a 4-core CPU with software rasterization (about 3–4 fps) after the baked-backdrop optimization (baking `bg.png` cut per-frame cost from ~1.0 s to ~0.3–0.5 s per frame).
- The `stills/` in this repo were exported from the delivered `docs/demo.mp4`.

## Checks performed on the delivered files (2026-12-31)

```text
ffprobe docs/demo.mp4
  → format mov/mp4, 85.000 s, 27,547,803 bytes, 2,592,734 bps
  → video: h264 High, 1920×1080, yuv420p, 30/1 fps, 2,550 frames, 2,383,703 bps
  → audio: aac LC, 48,000 Hz, stereo, 200,140 bps
  → moov atom at byte 36 (faststart), mdat at byte 93,928
ffmpeg -v error -i docs/demo.mp4 -f null -   → exits 0, no decode errors
ffmpeg ebur128 on the MP4 audio              → −16.0 LUFS integrated, −1.5 dBFS true peak, LRA 4.2
ffprobe docs/demo-voiceover.mp3              → mp3, 85.032 s, 192 kbps, 48 kHz stereo (decodes clean)
VO/picture sync check                        → final MP4 audio vs VO stem cross-correlation:
                                               0.0 ms lag for all 8 scenes (corr 0.974–0.995)
forge test                                   → 12 passed, 0 failed
pnpm exec vitest run (3 app crypto files)    → 4 passed (3 files)
eth_getTransactionReceipt × 9, rpc.xlayer.tech → all status 0x1, blocks 79,894,028…79,894,152
sourcify.dev contract 196/0xD433…E2E7        → exact_match (creation + runtime), matchId 64445719
render                                       → 2,550 frames in 834 s (4 workers, 4 cores, software raster)
```
