# Hackathon submission draft

## Project name
PQ Vault

## One-line pitch
A capped OKB/USDT savings vault on X Layer where a stolen EVM key alone cannot drain your savings: withdrawals need the bound EVM wallet and a valid ML-DSA-65 signature, with time-delayed PQ-key rotation and recovery.

## Target users
X Layer savers holding OKB/USDT, PQ-native traders who want to lock profits behind a PQ key, and launchpad/PQ communities that already manage ML-DSA keys.

## Business model
0.25% withdrawal fee accrued to an immutable fee recipient. Hard beta caps: 20 OKB + 20,000 USDT. Future: yield share if integrated with Aave/Morpho, white-label vaults for DAOs/treasuries. No token, no fabricated revenue, no fake activity.

## Post-quantum integration
- Direct calls to X Layer mainnet ML-DSA-65 precompile `0x786C617965720000000000000000000000000100` inside the vault.
- Two-factor withdrawal: bound EVM account + ML-DSA signature over action/token/amount/nonce/deadline.
- Time-delayed normal rotation (48h) and recovery (7d), cancelable by the current PQ key.
- Browser-native ML-DSA key management; no new custody/upgrade admin.
- PQ Saver SBT + daily ML-DSA check-in for repeat onchain activity.

## Mainnet
- PQVault: `0xFeCd2982812F51cAbAfE06c26139a4Bf853A4f4A`
- PQVaultSBT: `0xFeCd2982812F51cAbAfE06c26139a4Bf853A4f4A`
- Deploy tx: `0xFeCd2982812F51cAbAfE06c26139a4Bf853A4f4A`
- Sample txs: `https://sourcify.dev/server/v2/contract/196/0xFeCd2982812F51cAbAfE06c26139a4Bf853A4f4A`
- Sourcify: `https://sourcify.dev/server/v2/contract/196/0xFeCd2982812F51cAbAfE06c26139a4Bf853A4f4A`

## Verification
- Repo: `<repo URL>`
- Commands: `forge test -vvv`; `cd app && pnpm vitest run ... && pnpm build`
- Live app: `<URL>`
- Demo video: `<URL>`

## Honest notes
Unaudited beta; hard caps; no yield; EVM key loss freezes funds in v1; both keys compromised loses funds; recovery has a 7-day race window. PQ Saver SBT/points have no monetary value. User/onchain targets are modest and real: 10–30 depositors, real mainnet txs, no fabricated metrics.
