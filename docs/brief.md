# Hackathon brief — X Layer × Pump.fun Post-Quantum Season

_Captured: 2026-12-30/31 (session). Sources linked; facts marked verified vs inferred._

## Event (verified)

- **Event:** X Layer × Pump.fun: Post-Quantum Ecosystem Hackathon (Build X Series, Post-Quantum Season)
- **Page:** https://web3.okx.com/xlayer/build-x-series
- **Registration:** https://forms.gle/gqpuhsQB2zLU67A39
- **Support:** https://t.me/+-7ouB60aYig2MmM1
- **Window:** Dec 30, 2026 – Jan 6, 2027, 23:59 UTC (8 days). Winners announced Jan 7, 2027.
- **Prizes:** 100,000 USDT total — 1st 70,000 / 2nd 20,000 / 3rd 10,000.
- **Organizer/judges:** X Layer team (sole organizer/judge/prize provider per page terms). Pump.fun named as co-host in overview but absent from prizes/requirements/judging/terms.
- **Eligibility/constraints (from page):** projects must be built on X Layer mainnet with working build and reproducible verification steps (contract addresses/tx links). Use X Layer mainnet PQ capabilities; PQ SDK / OKX Wallet upcoming PQ upgrade / SBTs / other ecosystem features encouraged. Existing projects allowed only with substantial new development during event; only work completed during event judged. No cheating, fabricated functionality/data, or judging manipulation.

## Judging criteria (official)

| Criterion | What judges see | Our proof |
|---|---|---|
| **Level of commercialization** | clear target audience, viable business model, credible path to long-term operation | X Layer savers/PQ traders; 0.25% withdrawal fee (immutable onchain), hard caps; roadmap: yield share, white-label vaults |
| **User and onchain activity** | real user growth/retention and onchain engagement | Mainnet contract + real txs (register/deposit/check-in/withdraw/rotate/cancel/recovery/cancel); PQ Saver SBT + daily ML-DSA check-in for repeat activity; open for real users |
| **Post-quantum integration** | mainnet PQ capabilities, PQ SDK, innovative experiences around OKX Wallet upcoming PQ upgrade, SBTs, other ecosystem features | Direct ML-DSA-65 precompile verification in vault; browser ML-DSA keygen/sign; PQ action digests; PQ Saver SBT; rotation/recovery UX for PQ keys |
| **Completeness and UX** | working build, smooth flows | Foundry tests 13/13, app tests 4/4, deployed/verified mainnet, frontend, docs, demo script |

## X Layer PQ facts (verified)

- Mainnet chain ID **196**, RPC `https://rpc.xlayer.tech`.
- ML-DSA-65 precompile live: `0x786C617965720000000000000000000000000100` (input `pk(1952)||sig(3309)||msg`, output 32-byte 1/0, gas `9000+6*ceil(msg/32)`).
- SLH-DSA precompile live: `0x786c617965720000000000000000000000000101`.
- Official PQ smart accounts (mainnet): Factory `0x44bCF038Bd03138dF5BF3C04A668eb750493753e` has `createAccount/getAddress`; SmartWallet has `isValidSignature/getOwnerKeys/ownerCount` but **no `addOwner/updateOwner` key rotation** (verified by selector probe). Contracts source-unverified on Sourcify.
- OKX Wallet one-click PQ upgrade: announced/“upcoming”, not broadly shipped as of 2026-12-30 (per hackathon page + quantumcrypto.dev report).
- PQ ecosystem is early: ~16,595 Factory wallets, ~4,354 PQSBT mints, ~1,064 ECDSA-disabled; 86–92% batch/scripted (quantumcrypto.dev / community map). Real consumer PQ surface is small.
- PQ20 is the most active PQ-native consumer market: contract `0x5eeF9bF8BD20bc54C3c87860bD380B549B4460A4` (Sourcify verified), 21k minted out, 22,583 sales / 891.4 OKB volume (onchain read 2026-12-30), Dec 28 snapshot 4,831 sales / 4,267 IDs.
- Live PQ projects: VECT (PQ permits), QFun (PQ accounts), Ignix pq.guard (platform-side), XLaunch, AgentFly AFPQ, Circle PQ Registry, PQ20/wPQ20, Quinx/SLH-DSA, etc. Many are launchpad/token plays.

## Competitors / alternatives (evidence)

| Alternative | What it does | Gap / why not a substitute |
|---|---|---|
| Official OKX PQ SmartWallet | PQ account with ML-DSA validator | No key rotation; no consumer savings vault UX; no daily check-in/SBT flow; upgrade not shipped. |
| QFun PQ accounts | Source-verified PQ account stack | Fixed key hash, no rotation; launchpad-specific, not savings vault. |
| Ignix pq.guard | Platform-side ECDSA+ML-DSA for vault/admin/launch | Not a reusable user vault; protects Ignix operations, not user savings. |
| Atropyle | Inheritance vault on X Layer | Not post-quantum (TapeOut circuit model). |
| PQ20 / AgentFly / VECT | PQ-native apps | Assets/identity/launch, not two-factor savings vault. |
| Safe on X Layer | ECDSA multisig treasury | No PQ signer path; no ML-DSA precompile integration. |

## Chosen bet

**PQ Vault** — a capped OKB/USDT savings vault on X Layer where withdrawals require the bound EVM wallet + a valid ML-DSA-65 signature, with 48h PQ-key rotation, 7d EVM-initiated recovery cancelable by PQ key, PQ Saver SBT, and daily ML-DSA check-in.

**Why this bet (honest):** it is the only idea that survived as a buildable, non-fake PQ-native product after brutal kill-tests of 24+ alternatives. It is not a proven 7-day revenue business (market is small/batchy); it is a prize-first submission with real mainnet proof, strong PQ integration, and a clear security story.

**Known weakness:** user/onchain activity will be modest unless we drive real users. Mitigations: SBT + daily check-in create repeat PQ txs; open demo; clear Telegram/X outreach; invite PQ20/PQ community to try small deposits.

## Sources

- Hackathon: https://web3.okx.com/xlayer/build-x-series
- X Layer PQ overview: https://web3.okx.com/explorer/x-layer/evm/post-quantum
- OKX OnchainOS PQC docs: https://web3.okx.com/onchainos/dev-docs/xlayer/testnetpqc
- PQ SDK repo: https://github.com/okx/xlayer-sdk
- PQ20 contract (Sourcify): https://sourcify.dev/server/v2/contract/196/0x5eeF9bF8BD20bc54C3c87860bD380B549B4460A4
- PQ20 site: https://pq20.org
- X Layer explorer: https://www.okx.com/web3/explorer/xlayer
- quantumcrypto.dev X Layer report: https://www.quantumcrypto.dev/news/2026-12-30-xlayer-pumpfun-pq-hackathon-wallet-sdk-gaps/
- Safe on X Layer: https://web3.okx.com/onchainos/dev-docs/xlayer/developer/build-on-xlayer/safe-wallet
- Deployed PQ Vault (this project): https://www.okx.com/web3/explorer/xlayer/evm/address/0xD433724AA55800bAF2cbfB61790db84a79e0E2E7
- Sourcify PQ Vault: https://sourcify.dev/server/v2/contract/196/0xD433724AA55800bAF2cbfB61790db84a79e0E2E7
