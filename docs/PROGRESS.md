# Progress log

## Cycle 1 — 2026-12-31

### Changes
- Read hackathon page/rules/criteria and X Layer PQ docs; saved `docs/brief.md`.
- Ran brutal ideation/kill-tests (24+ concepts). No concept survived as a proven 7-day revenue business; PQ Vault selected as strongest prize-first build.
- Built `PQVault.sol` + `PQVaultSBT.sol` (soulbound receipt) + daily ML-DSA check-in.
- Wrote Foundry tests (12/12 pass) and app crypto tests (4/4 pass).
- Deployed to X Layer mainnet: `0xFeCd2982812F51cAbAfE06c26139a4Bf853A4f4A` (SBT `0x00ADC9eC92c265a98D8013066fA1aA7120923841`).
- Sourcify verified (exact match).
- Ran real mainnet smoke txs: register, deposit, check-in, withdraw, rotation initiate/cancel, recovery initiate/cancel.
- Built React/Vite frontend (vault, rotation, security, docs tabs) and mainnet precompile verify script.
- Added README, verification, deployment, demo script, submission draft.

### Evidence
- Tests: `forge test -vvv` → 12 passed, 0 failed.
- App: `pnpm vitest run ...` → 4 passed; `pnpm build` passes.
- Deploy tx: `0x9f5a965520562112c3014556714003f036c07417d8beed9c82bb1c1f373bcd5d`
- Sourcify: https://sourcify.dev/server/v2/contract/196/0xFeCd2982812F51cAbAfE06c26139a4Bf853A4f4A
- Smoke txs recorded in `README.md` / `docs/VERIFICATION.md`.

### Scores / rank
- Pending: 3 fresh judge subagents (sponsor engineer, veteran judge, skeptical user).

### Next target
- Get judge scores, fix lowest-scoring gaps (likely: real external users/onchain activity, demo video, clearer commercialization, mobile polish).
- Do not fabricate users/metrics. Use real outreach channels and real small-user smoke tests only with consent.
