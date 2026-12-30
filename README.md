# PQ Vault

A capped OKB/USDT savings vault on X Layer mainnet where **withdrawals require both the bound EVM wallet and a valid ML-DSA-65 signature**, with time-delayed PQ-key rotation/recovery.

**One-line pitch:** A stolen EVM key alone cannot drain your savings.

## Architecture

```mermaid
flowchart LR
  U[User browser] -->|create/import ML-DSA key| K[Local encrypted key vault]
  U -->|connect wallet| W[OKX Wallet / MetaMask]
  W -->|send tx + pay gas| C[PQVault contract]
  K -->|sign action digest| S[ML-DSA-65 signature]
  S --> W
  C -->|pk||sig||digest| P[ML-DSA-65 precompile 0x786c...0100]
  P -->|valid 1 / invalid 0| C
  C -->|first deposit| B[PQ Saver SBT]
  C -->|daily PQ check-in| PTS[Onchain streak / points]
  C -->|withdraw net - 0.25% fee| U
```

## Why this exists

X Layer has live ML-DSA-65 verification, but official PQ smart accounts have no key-rotation selectors and there is no simple consumer vault requiring two independent factors to move long-lived savings. PQ Vault protects OKB/USDT with:

- **Two-factor withdrawal:** the bound EVM address must submit the transaction (`msg.sender`) and provide a valid ML-DSA-65 signature over the action digest.
- **Normal rotation:** EVM wallet + current PQ key; 48-hour delay; old PQ key can cancel before finalization.
- **Recovery rotation:** EVM wallet alone; 7-day delay; current PQ key can cancel permissionlessly before finalization.
- **PQ Saver SBT:** soulbound receipt minted on first deposit (ERC-5192-style, non-transferable).
- **Daily ML-DSA check-in:** repeat PQ-verified transactions; onchain streak/points (no monetary value).
- **Hard caps:** 20 OKB + 20,000 USDT; no admin, no upgrade, no yield.
- **Fee:** 0.25% withdrawal fee accrued to an immutable `feeRecipient`.

## Mainnet addresses

| Item | Address |
|---|---|
| PQVault | `0xFeCd2982812F51cAbAfE06c26139a4Bf853A4f4A` |
| PQVaultSBT | `0x00ADC9eC92c265a98D8013066fA1aA7120923841` |
| USDT | `0x1E4a5963aBFD975d8c9021ce480b42188849D41d` |
| ML-DSA-65 precompile | `0x786C617965720000000000000000000000000100` |
| Chain ID | `196` |
| RPC | `https://rpc.xlayer.tech` (fallback `https://xlayerrpc.okx.com`) |
| Explorer | `https://www.okx.com/web3/explorer/xlayer` |

## Live mainnet proof

- Deploy tx: `0x9f5a965520562112c3014556714003f036c07417d8beed9c82bb1c1f373bcd5d`
- PQVault: `0xFeCd2982812F51cAbAfE06c26139a4Bf853A4f4A`
- PQVaultSBT: `0x00ADC9eC92c265a98D8013066fA1aA7120923841`
- Sourcify: https://sourcify.dev/server/v2/contract/196/0xFeCd2982812F51cAbAfE06c26139a4Bf853A4f4A

Smoke transactions (real mainnet):
- register: `0xe02ed4b756007a3c7db3e71077e71dd8adf06dc6796c47c6044983332c4a1004`
- depositOKB: `0x9c8b814d932d5212e50256e114744c28293654a82db60a1d22e6706f905544f6`
- checkIn (ML-DSA): `0x726a4a03df2bd3b89f658cd4085d7d4143033af2fe26296dcc333a057f66637e`
- withdrawOKB (ML-DSA + EVM): `0x0154623d16375d412ed1c970e89f2149980a36a0eeb9063f90cd6315932badf4`
- initiateRotation: `0x65447514a1a2cff9ddb4a73cdcf5cbdb12f1948279e1f6d81293c00851c33abe`
- cancelPending: `0xe75bb57e669da7c165246713a2cbdf2715cbc65630125ac336dede6e0b037400`
- initiateRecovery: `0x0574a7911d34b8c32b0f468f464b7c277cca65c74abece1d27d83f141dbf4024`
- cancelPending recovery: `0xa194cf5c9312f7d4394af4f73a698d86c8d22512fb542a1bab616487d7e30aee`

## Verify

```bash
# Contract + SBT + check-in tests
forge test -vvv

# App crypto tests
cd app
pnpm vitest run src/lib/mldsa.test.ts src/lib/digest.test.ts src/lib/vault.test.ts

# Build
pnpm build
```

Expected: **12 Foundry tests pass**, **4 app tests pass**, Vite build succeeds.

## Run locally

```bash
cd app
cp .env.example .env
# set VITE_VAULT_ADDRESS to the deployed vault
pnpm dev
```

Open the local URL, connect OKX Wallet or MetaMask on X Layer mainnet (chain 196), create/import an ML-DSA key, register it, and deposit.

## Useful scripts

```bash
# verify ML-DSA precompile on X Layer mainnet (no funds spent)
cd app && pnpm exec tsx scripts/verify-precompile.ts

# run mainnet smoke flow (needs funded PRIVATE_KEY in ../.env; spends small OKB)
cd app && VAULT=0xFeCd2982812F51cAbAfE06c26139a4Bf853A4f4A pnpm exec tsx scripts/smoke.ts
```

## How it works

1. Create a 32-byte seed locally; derive an ML-DSA-65 keypair; store the key encrypted (AES-256-GCM + scrypt) in IndexedDB.
2. Register the key on the vault (`registerPQKey`). The EVM wallet pays gas; the PQ key signs the registration digest.
3. Deposit OKB or approve+deposit USDT. The first deposit mints the PQ Saver SBT.
4. Withdraw: the EVM wallet sends the transaction and the PQ key signs the withdrawal digest. The contract verifies the signature via the X Layer precompile.
5. Check in once per UTC day with the PQ key to build a streak and points.
6. Rotate: normal rotation (EVM + current PQ key, 48h) or recovery (EVM only, 7d). The current PQ key can cancel either before finalization.

## Security disclosures

- **Unaudited beta.** No admin, no upgrade, no yield; hard caps limit loss.
- **If the EVM key is lost, funds are frozen in v1.** There is no EVM-owner recovery.
- **If both EVM and PQ keys are stolen, funds can be withdrawn.** No contract can stop both factors being compromised.
- **A stolen EVM key can initiate recovery**, but the current PQ key can cancel permissionlessly within 7 days. If the PQ key is also lost, the attacker can finalize.
- **No EVM private key or seed phrase is ever requested.**
- PQ Saver SBT and points have no monetary value.
- USDT issuer risk, X Layer network/RPC risk, browser key-management risk.

## Repository layout

- `src/PQVault.sol` — vault contract.
- `src/PQVaultSBT.sol` — soulbound receipt token.
- `test/` — Foundry tests, mock USDT, test harness.
- `script/Deploy.s.sol` — deployment script.
- `app/` — Vite + React frontend.
- `docs/` — spec, plan, verification, demo script, submission pack.
