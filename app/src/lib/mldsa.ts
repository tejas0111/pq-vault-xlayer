import {
  generate,
  keygenFromSeed,
  getPublicKey,
  sign,
  verify,
  encodeVerifyInput,
  decodeOutput,
  ML_DSA_PRECOMPILE_ADDRESS_HEX,
  PK_LEN,
  SIG_LEN,
  SK_LEN,
  SEED_LEN,
} from './vendor/xlayer-pqc/ml-dsa/index.js';
import { bytesToHex, hexToBytes, keccak256, type Hex } from 'viem';

export { keygenFromSeed, getPublicKey, encodeVerifyInput, decodeOutput, PK_LEN, SIG_LEN, SK_LEN, SEED_LEN };
export const ML_DSA_PRECOMPILE = ML_DSA_PRECOMPILE_ADDRESS_HEX as `0x${string}`;

export function generateKey(): { secretKey: Uint8Array; publicKey: Uint8Array } {
  return generate();
}

export function keyFromSecretKey(secretKey: Uint8Array): { secretKey: Uint8Array; publicKey: Uint8Array } {
  return { secretKey, publicKey: getPublicKey(secretKey) };
}

export function fingerprint(publicKey: Uint8Array): Hex {
  return keccak256(publicKey);
}

export function signDigest(secretKey: Uint8Array, digest: Hex): Uint8Array {
  return sign(secretKey, hexToBytes(digest));
}

export function verifyDigest(publicKey: Uint8Array, digest: Hex, signature: Uint8Array): boolean {
  return verify(publicKey, hexToBytes(digest), signature);
}

export function publicKeyHex(publicKey: Uint8Array): Hex {
  return bytesToHex(publicKey);
}
