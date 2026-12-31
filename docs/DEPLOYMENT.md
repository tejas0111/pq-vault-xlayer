# Deployment

## Network

- X Layer mainnet, chain ID `196`
- RPC: `https://rpc.xlayer.tech` (fallback `https://xlayerrpc.okx.com`)
- Explorer: `https://www.okx.com/web3/explorer/xlayer`
- ML-DSA-65 precompile: `0x786C617965720000000000000000000000000100`
- USDT: `0x1E4a5963aBFD975d8c9021ce480b42188849D41d`

## Current deployment (v2)

| Item | Value |
|---|---|
| PQVault | `0xD433724AA55800bAF2cbfB61790db84a79e0E2E7` |
| PQVaultSBT | `0x88054FADB4573F4e8E8B984a8B2E3aEbB065a1DE` |
| Deploy tx | `0x5c0a6824697d528137d79cae3dc5da946a00aff53b6140512935e1d2d3a7a72e` (success, block `79894028`) |
| Deployer / fee recipient | `0x2e421d2f1CFffEcD0C13bfF645778ED04DEC41eC` |
| Sourcify | https://sourcify.dev/server/v2/contract/196/0xD433724AA55800bAF2cbfB61790db84a79e0E2E7 (`exact_match`) |

Onchain reads confirming the configuration:

```bash
RPC=https://rpc.xlayer.tech
VAULT=0xD433724AA55800bAF2cbfB61790db84a79e0E2E7
cast call $VAULT "feeRecipient()(address)" --rpc-url $RPC
cast call $VAULT "sbt()(address)" --rpc-url $RPC
```

## Deploy a new instance

`feeRecipient` is immutable. Set it to the address that should receive the 0.25% withdrawal fees. The constructor takes only `feeRecipient`; there is no owner, admin or upgrade path.

```bash
export RPC_URL=https://rpc.xlayer.tech
export FEE_RECIPIENT=<fee recipient address>
export PRIVATE_KEY=<deployer private key>
forge script script/Deploy.s.sol:Deploy --rpc-url $RPC_URL --private-key $PRIVATE_KEY --broadcast -vvv
```

The script deploys `PQVault`; the `PQVaultSBT` is created by the vault constructor. Record:

- PQVault address
- PQVaultSBT address (`cast call <vault> "sbt()(address)" --rpc-url $RPC_URL`)
- Deploy tx hash

Pre-deployment dry run (simulation only, 2026-12-30):

```bash
FEE_RECIPIENT=0x000000000000000000000000000000000000dEaD \
  forge script script/Deploy.s.sol:Deploy --fork-url https://rpc.xlayer.tech -vvv
```

- Estimated gas: ~2,450,552
- Estimated cost: ~0.000098 OKB at ~0.04 gwei
- Simulation completed successfully.

## Verify on Sourcify

```bash
forge verify-contract <vault> src/PQVault.sol:PQVault \
  --chain 196 --verifier sourcify --verifier-url https://sourcify.dev/server/ \
  --constructor-args $(cast abi-encode "constructor(address)" $FEE_RECIPIENT) --watch
```

`PQVaultSBT` is created inside the vault constructor; it is not required for the vault's Sourcify match.

## Configure the frontend

```bash
cd app
cp .env.example .env   # already set to the live vault address
pnpm install --frozen-lockfile
pnpm dev               # or: pnpm build
```

`app/.env` is gitignored and needs only the public `VITE_VAULT_ADDRESS`. The GitHub Pages workflow (`.github/workflows/pages.yml`) injects the vault address and `BASE_PATH=/pq-vault-xlayer/` at build time; Netlify (`netlify.toml`) builds from `app/`. If `VITE_VAULT_ADDRESS` is unset, `app/src/config.ts` falls back to the live vault address.
