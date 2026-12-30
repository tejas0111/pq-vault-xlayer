import { describe, expect, it } from 'vitest';
import { zeroAddress } from 'viem';
import { buildVaultDigest } from './digest.js';

describe('PQ Vault digest', () => {
  it('matches the fixed vector', () => {
    expect(
      buildVaultDigest({
        chainId: 196n,
        vault: '0x0000000000000000000000000000000000000001',
        action: 'Register',
        account: '0x0000000000000000000000000000000000000002',
        keyHash: '0x1111111111111111111111111111111111111111111111111111111111111111',
        token: zeroAddress,
        amount: 0n,
        newKeyHash: '0x0000000000000000000000000000000000000000000000000000000000000000',
        nonce: 0n,
        deadline: 1767225600n,
      }),
    ).toBe('0xfa73de6a58d6acbd18fcd1538c076c7d36d6327b0f3e3d3d4cd45f13be4dc84e');
  });
});
