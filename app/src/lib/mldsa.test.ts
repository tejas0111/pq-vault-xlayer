import { describe, expect, it } from 'vitest';
import { bytesToHex, keccak256, stringToBytes } from 'viem';
import { generateKey, signDigest, verifyDigest, fingerprint, PK_LEN, SIG_LEN } from './mldsa.js';

describe('ML-DSA-65', () => {
  it('signs, verifies, and rejects tampering', () => {
    const { secretKey, publicKey } = generateKey();
    expect(publicKey.length).toBe(PK_LEN);
    const digest = keccak256(stringToBytes('pq-vault test'));
    const sig = signDigest(secretKey, digest);
    expect(sig.length).toBe(SIG_LEN);
    expect(verifyDigest(publicKey, digest, sig)).toBe(true);
    const bad = sig.slice();
    bad[0] = (bad[0] ?? 0) ^ 1;
    expect(verifyDigest(publicKey, digest, bad)).toBe(false);
    expect(fingerprint(publicKey)).toMatch(/^0x[0-9a-f]{64}$/);
    expect(bytesToHex(publicKey)).toHaveLength(2 + PK_LEN * 2);
  });
});
