import {
  bytesToHex,
  createPublicClient,
  hexToBytes,
  http,
  keccak256,
  stringToBytes,
} from 'viem';
import { generateKey, signDigest, encodeVerifyInput, decodeOutput, ML_DSA_PRECOMPILE } from '../src/lib/mldsa.js';

const RPC = process.env.RPC_URL ?? 'https://rpc.xlayer.tech';
const client = createPublicClient({ transport: http(RPC) });

async function main() {
  const { secretKey, publicKey } = generateKey();
  const digest = keccak256(stringToBytes('pq-vault precompile verification'));
  const signature = signDigest(secretKey, digest);
  const data = bytesToHex(encodeVerifyInput(publicKey, signature, hexToBytes(digest)));

  const valid = await client.call({ to: ML_DSA_PRECOMPILE as `0x${string}`, data });
  const badSig = signature.slice();
  badSig[0] = (badSig[0] ?? 0) ^ 1;
  const invalid = await client.call({
    to: ML_DSA_PRECOMPILE as `0x${string}`,
    data: bytesToHex(encodeVerifyInput(publicKey, badSig, hexToBytes(digest))),
  });

  console.log('rpc:', RPC);
  console.log('block:', (await client.getBlockNumber()).toString());
  console.log('precompile:', ML_DSA_PRECOMPILE);
  console.log('valid signature:', valid.data ? decodeOutput(valid.data) : null);
  console.log('tampered signature:', invalid.data ? decodeOutput(invalid.data) : null);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
