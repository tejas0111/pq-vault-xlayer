import { describe, expect, it } from 'vitest';
import { bytesToHex, zeroAddress } from 'viem';
import { generateKey, fingerprint } from './mldsa.js';
import { encryptVault, decryptVault, type VaultPayload } from './vault.js';

function payload(): VaultPayload {
  const { secretKey, publicKey } = generateKey();
  return {
    version: 1,
    seed: bytesToHex(crypto.getRandomValues(new Uint8Array(32))),
    secretKey: bytesToHex(secretKey),
    publicKey: bytesToHex(publicKey),
    fingerprint: fingerprint(publicKey),
    boundAddress: zeroAddress,
    createdAt: '2026-12-30T00:00:00.000Z',
  };
}

const FAST = { N: 1024, r: 8, p: 1 };

describe('vault encryption', () => {
  it('encrypts and decrypts', async () => {
    const p = payload();
    const file = await encryptVault(p, 'correct horse battery staple', FAST);
    expect(await decryptVault(file, 'correct horse battery staple')).toEqual(p);
  });

  it('rejects wrong passphrase and tampering', async () => {
    const p = payload();
    const file = await encryptVault(p, 'correct horse battery staple', FAST);
    await expect(decryptVault(file, 'wrong')).rejects.toBeTruthy();
    const last = file.cipher.ciphertext.slice(-2);
    const bad = `${file.cipher.ciphertext.slice(0, -2)}${last === '00' ? '01' : '00'}`;
    await expect(
      decryptVault({ ...file, cipher: { ...file.cipher, ciphertext: bad as `0x${string}` } }, 'correct horse battery staple'),
    ).rejects.toBeTruthy();
  });
});
