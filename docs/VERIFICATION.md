# Verification

## Automated tests

```bash
cd /home/tejas/Downloads/pq-vault
forge test -vvv
```

Result: **12 passed, 0 failed** (register, deposit caps, withdraw OKB/USDT, fee/claim, wrong key, replay, expiry, normal rotation/cancel/finalize, recovery/cancel/finalize, check-in/streak/SBT, soulbound, quote fee, receive revert).

```bash
cd app
pnpm vitest run src/lib/mldsa.test.ts src/lib/digest.test.ts src/lib/vault.test.ts
pnpm build
```

Result: **4 tests passed**; TypeScript + Vite build succeed.

## Mainnet deployment

- PQVault: `<fill after deploy>`
- PQVaultSBT: `<fill after deploy>`
- Deploy tx: `<fill after deploy>`
- Sourcify: `<fill after deploy>`

## Mainnet smoke transactions

Fill with real hashes only after running. Do not fabricate.

| Action | Tx hash | Notes |
|---|---|---|
| Register key | `<tx>` | gas only |
| Deposit OKB | `<tx>` | small approved amount |
| Daily check-in | `<tx>` | PQ precompile call |
| Withdraw OKB | `<tx>` | EVM + PQ signature; fee accrued |
| Deposit USDT | `<tx>` | approve + deposit |
| Withdraw USDT | `<tx>` | EVM + PQ signature |
| Initiate normal rotation | `<tx>` | pending 48h |
| Cancel pending | `<tx>` | permissionless with old PQ key |
| Initiate recovery | `<tx>` | EVM only; 7d |
| Cancel recovery | `<tx>` | permissionless with old PQ key |

Finalize-after-ETA is covered by Foundry tests (warp). A mainnet finalize requires waiting 48h/7d; do not fake it.

## Useful read commands

```bash
RPC=https://rpc.xlayer.tech
VAULT=<vault>
ADDR=<account>
cast call $VAULT "accounts(address)(bytes32,bytes32,uint64,uint8,uint256,uint256,uint256,uint64,uint64,uint256)" $ADDR --rpc-url $RPC
cast call $VAULT "totalOkb()(uint256)" --rpc-url $RPC
cast call $VAULT "totalUsdt()(uint256)" --rpc-url $RPC
cast call $VAULT "quoteFee(uint256)(uint256)" 1000000000000000000 --rpc-url $RPC
```
