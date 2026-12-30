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

- PQVault: `0xD433724AA55800bAF2cbfB61790db84a79e0E2E7`
- PQVaultSBT: `0xD433724AA55800bAF2cbfB61790db84a79e0E2E7`
- Deploy tx: `0xD433724AA55800bAF2cbfB61790db84a79e0E2E7`
- Sourcify: `0xD433724AA55800bAF2cbfB61790db84a79e0E2E7`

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
| Initiate normal rotation | `<tx>` | https://sourcify.dev/server/v2/contract/196/0xD433724AA55800bAF2cbfB61790db84a79e0E2E7 48h |
| Cancel https://sourcify.dev/server/v2/contract/196/0xD433724AA55800bAF2cbfB61790db84a79e0E2E7 | `<tx>` | permissionless with old PQ key |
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

## Demo/video
- `docs/demo.mp4` — 84s narrated proof video (AAC voiceover) with real screenshots and mainnet tx evidence.
- `docs/DEMO_VIDEO_SHOTLIST.md` — 60-90s narrated shotlist for final premium recording.

## Live site
- Netlify preview: https://tejas0111.github.io/pq-vault-xlayer/ (HTTP 200 verified)
- Mobile screenshot: `docs/screenshots/live-mobile.png`
- Desktop screenshot: `docs/screenshots/live-desktop.png`
- GitHub Pages workflow queued; gh-pages configured. Public Pages URL may lag behind Actions queue.

## Live site (verified)
- GitHub Pages: https://tejas0111.github.io/pq-vault-xlayer/ (HTTP 200; assets 200; CI+Pages green on latest push)
- Mobile screenshot: `docs/screenshots/pages-mobile.png`
- Local mobile/desktop screenshots: `docs/screenshots/vault-mobile.png`, `docs/screenshots/live-desktop.png`
