# PQ Vault — Judge Packet

## Submission
- Project: **PQ Vault**
- One-liner: A capped OKB/USDT savings vault on X Layer where a stolen EVM key alone cannot drain your savings.
- Live mainnet contract: `0xFeCd2982812F51cAbAfE06c26139a4Bf853A4f4A`
- PQ Saver SBT: `0x00ADC9eC92c265a98D8013066fA1aA7120923841`
- Deploy tx: `0x9f5a965520562112c3014556714003f036c07417d8beed9c82bb1c1f373bcd5d`
- Sourcify (exact match): https://sourcify.dev/server/v2/contract/196/0xFeCd2982812F51cAbAfE06c26139a4Bf853A4f4A
- Repo: /home/tejas/Downloads/pq-vault (local working copy)

## What it does
- Users create a local ML-DSA-65 key (browser, encrypted with AES-256-GCM + scrypt).
- Register key on vault (EVM wallet pays gas; PQ key signs registration digest).
- Deposit OKB or USDT (capped: 20 OKB / 20,000 USDT). First deposit mints a soulbound PQ Saver SBT.
- Withdraw requires **both**: bound EVM wallet (`msg.sender`) + valid ML-DSA-65 signature verified via X Layer precompile `0x786C617965720000000000000000000000000100`.
- Daily ML-DSA check-in creates repeat onchain activity (streak/points, no monetary value).
- Normal rotation: EVM + current PQ key, 48h delay. Recovery: EVM only, 7-day delay. Current PQ key can cancel either permissionlessly before finalization.
- 0.25% withdrawal fee to immutable fee recipient. No admin, no upgrade, no yield.

## Real mainnet proof (smoke txs)
- register: `0xe02ed4b756007a3c7db3e71077e71dd8adf06dc6796c47c6044983332c4a1004`
- depositOKB: `0x9c8b814d932d5212e50256e114744c28293654a82db60a1d22e6706f905544f6`
- checkIn (ML-DSA): `0x726a4a03df2bd3b89f658cd4085d7d4143033af2fe26296dcc333a057f66637e`
- withdrawOKB (EVM+PQ): `0x0154623d16375d412ed1c970e89f2149980a36a0eeb9063f90cd6315932badf4`
- rotation initiate/cancel: `0x65447514a1a2cff9ddb4a73cdcf5cbdb12f1948279e1f6d81293c00851c33abe` / `0xe75bb57e669da7c165246713a2cbdf2715cbc65630125ac336dede6e0b037400`
- recovery initiate/cancel: `0x0574a7911d34b8c32b0f468f464b7c277cca65c74abece1d27d83f141dbf4024` / `0xa194cf5c9312f7d4394af4f73a698d86c8d22512fb542a1bab616487d7e30aee`

## Verification
- `forge test -vvv` => 12/12 pass.
- `cd app && pnpm vitest run src/lib/mldsa.test.ts src/lib/digest.test.ts src/lib/vault.test.ts` => 4/4 pass.
- `cd app && pnpm build` => passes.
- `cd app && pnpm exec tsx scripts/verify-precompile.ts` => precompile valid=true, tampered=false.

## Official judging criteria (from hackathon page)
1. Level of commercialization: clear target audience, viable business model, credible path to long-term operation.
2. User and onchain activity: real user growth/retention and onchain engagement.
3. Post-quantum integration / value: degree of integration with X Layer mainnet PQ capabilities, including PQ SDK and innovative experiences around OKX Wallet upcoming PQ upgrade, SBTs, and other ecosystem features.
4. Completeness and experience: core features complete and deliver a smooth, user-friendly experience.

## Known limitations / risks (honest)
- Unaudited beta; hard caps limit loss.
- If EVM key is lost, funds frozen in v1.
- If both EVM and PQ keys are stolen, funds can be withdrawn.
- 7-day recovery race: stolen EVM key can initiate recovery; current PQ key can cancel within window.
- No yield; no admin/upgrade.
- User traction is early; smoke txs are real but not broad user adoption.
- No demo video yet.
