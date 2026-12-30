# PQ Vault

![CI](https://github.com/tejas0111/pq-vault-xlayer/actions/workflows/ci.yml/badge.svg)

A capped OKB/USDT savings vault on X Layer mainnet where **withdrawals require both the bound EVM wallet and a valid ML-DSA-65 signature**, with time-delayed PQ-key rotation/recovery.

**One-line pitch:** A stolen EVM key alone cannot drain your savings.

## Fresh clone quickstart

Prerequisites: git, [Foundry](https://book.getfoundry.sh/) (`forge`), Node 24, and pnpm 11. `forge-std` is a git submodule, so initialize it after cloning. CI (`.github/workflows/ci.yml`) runs the same Foundry and app checks on push and pull requests.

```bash
git clone https://github.com/tejas0111/pq-vault-xlayer.git
cd pq-vault-xlayer
git submodule update --init --recursive

# Contracts: expect 12 passed
forge test -vvv

# App tests + build: expect 4 passed, then a Vite build
cd app
pnpm install --frozen-lockfile
printf 'VITE_VAULT_ADDRESS=0xD433724AA55800bAF2cbfB61790db84a79e0E2E7\n' > .env
pnpm exec vitest run src/lib/mldsa.test.ts src/lib/digest.test.ts src/lib/vault.test.ts
pnpm build

# Optional read-only check of the live ML-DSA-65 precompile (no funds spent)
pnpm exec tsx scripts/verify-precompile.ts

# Run locally
pnpm dev
```

`app/.env` is gitignored and the frontend only needs the public `VITE_VAULT_ADDRESS`; never put a private key or seed phrase in it. The pre-filled address is the live X Layer mainnet vault listed below. Open the dev URL and connect OKX Wallet or MetaMask on X Layer mainnet (chain 196).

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
| PQVault | `0xD433724AA55800bAF2cbfB61790db84a79e0E2E7` |
| PQVaultSBT | `0x88054FADB4573F4e8E8B984a8B2E3aEbB065a1DE` |
| USDT | `0x1E4a5963aBFD975d8c9021ce480b42188849D41d` |
| ML-DSA-65 precompile | `0x786C617965720000000000000000000000000100` |
| Chain ID | `196` |
| RPC | `https://rpc.xlayer.tech` (fallback `https://xlayerrpc.okx.com`) |
| Explorer | `https://www.okx.com/web3/explorer/xlayer` |

## Live app

- https://tejas0111.github.io/pq-vault-xlayer/
- Netlify backup: https://pq-vault-xlayer-2026.netlify.app/

## Demo

- 84s narrated proof video: `docs/demo.mp4`
- Shotlist: `docs/DEMO_VIDEO_SHOTLIST.md`
- Mobile screenshot: `docs/screenshots/pages-mobile.png`

## Live mainnet proof

- Deploy tx: `0x5c0a6824697d528137d79cae3dc5da946a00aff53b6140512935e1d2d3a7a72e`
- PQVault: `0xD433724AA55800bAF2cbfB61790db84a79e0E2E7`
- PQVaultSBT: `0x88054FADB4573F4e8E8B984a8B2E3aEbB065a1DE`
- Sourcify: https://sourcify.dev/server/v2/contract/196/0xD433724AA55800bAF2cbfB61790db84a79e0E2E7

Smoke transactions (real mainnet, v2):
- register: `0xcda38e2ddc2c0d06ada10dce7d0ac3ef6fe86c8d229b3e11b74de962431af421`
- depositOKB: `0x0ecf2bc50fa87aa848e214763b21d5f8dd7fee05e9c7c7ae96e9f72c443b2ad7`
- checkIn (ML-DSA): `0xb37b8af2119554157e50a21cf63b2aea2ba419fa0cd355f719a40e6a01dcbf6c`
- withdrawOKB (EVM+PQ): `0x4bef2f9690e9b6ce408689494bb48e568e2e62be8d33cf76ade3c2c11162ff44`
- rotation initiate/cancel: `0xfb51c243f4e35fee8a3e49db3d5c5bd33cc4363aa92d0da857b428ec1e579a7c` / `0x949661a6b964e28257e732af166dc4365f5f7011935531b40fa451fb8a1e3cd8`
- recovery initiate/cancel: `0x6ff9b024ddf27522c46ee9e142a598c125102a4c911970b871426aadb1db2188` / `0xc20b20bf6622c49d05fbddb6ba588ea9d27765d2c8c0dd2724f93218e12a7ee2`
- v2 note: after recovery cancel, recovery is locked for 7 days to prevent EVM-only grief-loop re-arming.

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
cd app && VAULT=0xD433724AA55800bAF2cbfB61790db84a79e0E2E7 pnpm exec tsx scripts/smoke.ts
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

## License

MIT License. Copyright (c) 2026 PQ Vault contributors. See [LICENSE](LICENSE).
