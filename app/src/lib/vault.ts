import { scryptAsync } from '@noble/hashes/scrypt.js';
import { utf8ToBytes } from '@noble/hashes/utils.js';
import { bytesToHex, hexToBytes, stringToBytes, type Address, type Hex } from 'viem';

export interface VaultPayload {
  version: 1;
  seed?: Hex;
  secretKey: Hex;
  publicKey: Hex;
  fingerprint: Hex;
  boundAddress: Address;
  createdAt: string;
}

export interface VaultKdf {
  name: 'scrypt';
  N: number;
  r: number;
  p: number;
  salt: Hex;
}

export interface VaultCipher {
  name: 'AES-GCM';
  iv: Hex;
  ciphertext: Hex;
}

export interface VaultFile {
  version: 1;
  kdf: VaultKdf;
  cipher: VaultCipher;
  publicKey: Hex;
  fingerprint: Hex;
  boundAddress: Address;
  createdAt: string;
}

export interface KdfOptions {
  N?: number;
  r?: number;
  p?: number;
}

const DEFAULT_KDF: Required<KdfOptions> = { N: 65536, r: 8, p: 1 };

function aadFor(boundAddress: Address): Uint8Array {
  return stringToBytes(`pq-vault-v1:${boundAddress.toLowerCase()}`);
}

async function deriveKey(passphrase: string, salt: Uint8Array, opts: Required<KdfOptions>): Promise<CryptoKey> {
  const keyBytes = await scryptAsync(utf8ToBytes(passphrase), salt, {
    N: opts.N,
    r: opts.r,
    p: opts.p,
    dkLen: 32,
  });
  try {
    return await crypto.subtle.importKey('raw', keyBytes, { name: 'AES-GCM' }, false, ['encrypt', 'decrypt']);
  } finally {
    keyBytes.fill(0);
  }
}

export async function encryptVault(
  payload: VaultPayload,
  passphrase: string,
  opts: KdfOptions = {},
): Promise<VaultFile> {
  if (passphrase.length < 10) throw new Error('Passphrase must be at least 10 characters');
  const kdf = { ...DEFAULT_KDF, ...opts };
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const key = await deriveKey(passphrase, salt, kdf);
  const ciphertext = new Uint8Array(
    await crypto.subtle.encrypt(
      { name: 'AES-GCM', iv: iv as BufferSource, additionalData: aadFor(payload.boundAddress) as BufferSource },
      key,
      stringToBytes(JSON.stringify(payload)) as BufferSource,
    ),
  );
  return {
    version: 1,
    kdf: { name: 'scrypt', ...kdf, salt: bytesToHex(salt) },
    cipher: { name: 'AES-GCM', iv: bytesToHex(iv), ciphertext: bytesToHex(ciphertext) },
    publicKey: payload.publicKey,
    fingerprint: payload.fingerprint,
    boundAddress: payload.boundAddress,
    createdAt: payload.createdAt,
  };
}

export async function decryptVault(file: VaultFile, passphrase: string): Promise<VaultPayload> {
  const key = await deriveKey(passphrase, hexToBytes(file.kdf.salt), {
    N: file.kdf.N,
    r: file.kdf.r,
    p: file.kdf.p,
  });
  let plaintext: ArrayBuffer;
  try {
    plaintext = await crypto.subtle.decrypt(
      { name: 'AES-GCM', iv: hexToBytes(file.cipher.iv) as BufferSource, additionalData: aadFor(file.boundAddress) as BufferSource },
      key,
      hexToBytes(file.cipher.ciphertext) as BufferSource,
    );
  } catch {
    throw new Error('Unable to decrypt vault: wrong passphrase or corrupted file');
  }
  const payload = JSON.parse(new TextDecoder().decode(plaintext)) as VaultPayload;
  if (
    payload.version !== 1 ||
    payload.boundAddress.toLowerCase() !== file.boundAddress.toLowerCase() ||
    payload.fingerprint !== file.fingerprint ||
    payload.publicKey !== file.publicKey
  ) {
    throw new Error('Vault metadata mismatch');
  }
  return payload;
}
