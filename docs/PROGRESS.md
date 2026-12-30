# Progress log

## Cycle 1 — 2026-12-31

### Changes
- Read hackathon page/rules/criteria and X Layer PQ docs; saved `docs/brief.md`.
- Ran brutal ideation/kill-tests (24+ concepts). No concept survived as a proven 7-day revenue business; PQ Vault selected as strongest prize-first build.
- Built `PQVault.sol` + `PQVaultSBT.sol` (soulbound receipt) + daily ML-DSA check-in.
- Wrote Foundry tests (12/12 pass) and app crypto tests (4/4 pass).
- Deployed to X Layer mainnet: `0xD433724AA55800bAF2cbfB61790db84a79e0E2E7` (SBT `0x88054FADB4573F4e8E8B984a8B2E3aEbB065a1DE`).
- Sourcify verified (exact match).
- Ran real mainnet smoke txs: register, deposit, check-in, withdraw, rotation initiate/cancel, recovery initiate/cancel.
- Built React/Vite frontend (vault, rotation, security, docs tabs) and mainnet precompile verify script.
- Added README, verification, deployment, demo script, submission draft.

### Evidence
- Tests: `forge test -vvv` → 12 passed, 0 failed.
- App: `pnpm vitest run ...` → 4 passed; `pnpm build` passes.
- Deploy tx: `0x5c0a6824697d528137d79cae3dc5da946a00aff53b6140512935e1d2d3a7a72e`
- Sourcify: https://sourcify.dev/server/v2/contract/196/0xD433724AA55800bAF2cbfB61790db84a79e0E2E7
- Smoke txs recorded in `README.md` / `docs/VERIFICATION.md`.

### Scores / rank
- Pending: 3 fresh judge subagents (sponsor engineer, veteran judge, skeptical user).

### Judge feedback (3 fresh subagents)
- Sponsor engineer: 3/10 commercialization, 2/10 activity, 7/10 PQ, 6/10 completeness. Flaws: weak economics/caps, smoke-only activity, recovery grief-loop/cancel UX.
- Veteran judge: 3/10 commercialization, 4/10 activity, 8/10 PQ, 4/10 completeness. Flaws: zero real users, economically dead on arrival, pitch/product mismatch (rotation UI missing from packet; submission copy errors).
- Skeptical user: 3/10 commercialization, 3/10 activity, 7/10 PQ, 4/10 completeness. Flaws: recovery re-arm/cancel race, no recovery UI in packet, not a business at caps.

### Fixes applied
- Fixed submission copy-paste errors (SBT/tx/Sourcify).
- Fixed withdrawal/deposit input parsing crash.
- Fixed SBT ID display.
- Added rotation/recovery UI and onchain proof links to frontend and judge packet.
- **Contract v2 fix deployed:** after a recovery cancel, recovery is locked for 7 days (`recoveryLockedUntil`) to prevent EVM-only grief-loop re-arming. Re-deployed and re-verified.
- v2: `0xD433724AA55800bAF2cbfB61790db84a79e0E2E7` (SBT `0x88054FADB4573F4e8E8B984a8B2E3aEbB065a1DE`), deploy tx `0x5c0a6824697d528137d79cae3dc5da946a00aff53b6140512935e1d2d3a7a72e`, Sourcify exact match. Full v2 smoke txs recorded.

### Next target
- Get real external users (small deposits/check-ins) via X Layer/PQ20/Telegram outreach; record evidence.
- Record demo video and deploy frontend publicly.
- Improve commercialization copy honestly (security vault beta, not yield product).
- Re-run judges after improvements.
