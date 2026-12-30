import { createPublicClient, formatEther, formatUnits, http, type Address } from 'viem';
import { pqVaultAbi } from '../src/lib/abi.js';

const RPC = process.env.RPC_URL ?? 'https://rpc.xlayer.tech';
const VAULT = (process.env.VAULT ?? process.env.VITE_VAULT_ADDRESS) as Address;
if (!VAULT) throw new Error('Set VAULT or VITE_VAULT_ADDRESS');
const client = createPublicClient({ transport: http(RPC) });

async function main() {
  const [totalOkb, totalUsdt, maxOkb, maxUsdt, feeRecipient, sbt] = await Promise.all([
    client.readContract({ address: VAULT, abi: pqVaultAbi, functionName: 'totalOkb' }),
    client.readContract({ address: VAULT, abi: pqVaultAbi, functionName: 'totalUsdt' }),
    client.readContract({ address: VAULT, abi: pqVaultAbi, functionName: 'MAX_OKB_TVL' }),
    client.readContract({ address: VAULT, abi: pqVaultAbi, functionName: 'MAX_USDT_TVL' }),
    client.readContract({ address: VAULT, abi: pqVaultAbi, functionName: 'feeRecipient' }),
    client.readContract({ address: VAULT, abi: pqVaultAbi, functionName: 'sbt' }),
  ]);
  console.log(JSON.stringify({
    vault: VAULT,
    feeRecipient,
    sbt,
    totalOkb: formatEther(totalOkb as bigint),
    totalUsdt: formatUnits(totalUsdt as bigint, 6),
    maxOkb: formatEther(maxOkb as bigint),
    maxUsdt: formatUnits(maxUsdt as bigint, 6),
  }, null, 2));
}
main().catch((e) => { console.error(e); process.exit(1); });
