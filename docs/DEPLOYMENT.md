# Deployment

## Network

- X Layer mainnet, chain ID `196`
- RPC: `https://rpc.xlayer.tech`
- Explorer: `https://www.okx.com/web3/explorer/xlayer`

## Deploy

`feeRecipient` is immutable. Set it to the address that should receive the 0.25% withdrawal fees.

```bash
cd /home/tejas/Downloads/pq-vault
export RPC_URL=https://rpc.xlayer.tech
export FEE_RECIPIENT=<fee recipient address>
export PRIVATE_KEY=<deployer private key>
forge script script/Deploy.s.sol:Deploy --rpc-url $RPC_URL --private-key $PRIVATE_KEY --broadcast -vvv
```

The script deploys `PQVault` and its `PQVaultSBT` in the constructor. Record:

- PQVault address
- PQVaultSBT address (`cast call <vault> "sbt()(address)" --rpc-url $RPC_URL`)
- Deploy tx hash

## Verify on Sourcify

```bash
forge verify-contract <vault> src/PQVault.sol:PQVault \
  --chain 196 --verifier sourcify --verifier-url https://sourcify.dev/server/ \
  --constructor-args $(cast abi-encode "constructor(address)" $FEE_RECIPIENT) --watch
```

Also verify `PQVaultSBT` if needed (it is created by the vault constructor; Sourcify may need its address and constructor args empty).

## Configure frontend

Create `app/.env`:

```bash
VITE_VAULT_ADDRESS=<vault address>
```

Then `cd app && pnpm dev`.

## Dry-run result (2026-12-30)

`FEE_RECIPIENT=0x000000000000000000000000000000000000dEaD forge script script/Deploy.s.sol:Deploy --fork-url https://rpc.xlayer.tech -vvv`

- Estimated gas: ~2,450,552
- Estimated cost: ~0.000098 OKB at ~0.04 gwei
- Simulation completed successfully.


## Deployed

- PQVault: `0xFeCd2982812F51cAbAfE06c26139a4Bf853A4f4A`
- PQVaultSBT: `0x00ADC9eC92c265a98D8013066fA1aA7120923841`
- Deploy tx: `0x9f5a965520562112c3014556714003f036c07417d8beed9c82bb1c1f373bcd5d`
- Sourcify: https://sourcify.dev/server/v2/contract/196/0xFeCd2982812F51cAbAfE06c26139a4Bf853A4f4A
- Deployer/fee recipient: `0x2e421d2f1CFffEcD0C13bfF645778ED04DEC41eC`
