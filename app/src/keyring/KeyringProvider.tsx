import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { del, get, keys, set } from 'idb-keyval';
import { bytesToHex, hexToBytes, type Address, type Hex } from 'viem';
import { decryptVault, encryptVault, fingerprint, getPublicKey, keygenFromSeed, SK_LEN, SEED_LEN, type VaultFile, type VaultPayload } from '../lib/index.js';

const VAULT_PREFIX = 'pq-vault:key:';

async function listStoredVaults(): Promise<VaultFile[]> {
  const allKeys = await keys();
  const out: VaultFile[] = [];
  for (const key of allKeys) {
    if (typeof key === 'string' && key.startsWith(VAULT_PREFIX)) {
      const vault = await get<VaultFile>(key);
      if (vault) out.push(vault);
    }
  }
  return out;
}

async function saveStoredVault(vault: VaultFile): Promise<void> {
  await set(`${VAULT_PREFIX}${vault.boundAddress.toLowerCase()}:${vault.fingerprint}`, vault);
}

async function deleteStoredVault(vault: VaultFile): Promise<void> {
  await del(`${VAULT_PREFIX}${vault.boundAddress.toLowerCase()}:${vault.fingerprint}`);
}

function buildPayload(secretKey: Uint8Array, publicKey: Uint8Array, boundAddress: Address, seed?: Uint8Array): VaultPayload {
  return {
    version: 1,
    ...(seed ? { seed: bytesToHex(seed) } : {}),
    secretKey: bytesToHex(secretKey),
    publicKey: bytesToHex(publicKey),
    fingerprint: fingerprint(publicKey),
    boundAddress,
    createdAt: new Date().toISOString(),
  };
}

export interface KeyringContextValue {
  vaults: VaultFile[];
  activeVault: VaultFile | null;
  payload: VaultPayload | null;
  unlocked: boolean;
  refreshVaults: () => Promise<void>;
  createVault: (boundAddress: Address, passphrase: string) => Promise<VaultFile>;
  createBackupKey: (boundAddress: Address, passphrase: string) => Promise<{ file: VaultFile; publicKey: Hex }>;
  unlock: (vault: VaultFile, passphrase: string) => Promise<VaultPayload>;
  lock: () => void;
  importBackup: (file: VaultFile, passphrase: string) => Promise<VaultFile>;
  exportBackup: (vault: VaultFile) => string;
  importSecretKey: (secretKeyHex: Hex, boundAddress: Address, passphrase: string) => Promise<VaultFile>;
  deleteVault: (vault: VaultFile) => Promise<void>;
}

const KeyringContext = createContext<KeyringContextValue | null>(null);

export function KeyringProvider({ children }: { children: ReactNode }) {
  const [vaults, setVaults] = useState<VaultFile[]>([]);
  const [activeVault, setActiveVault] = useState<VaultFile | null>(null);
  const [payload, setPayload] = useState<VaultPayload | null>(null);

  const refreshVaults = useCallback(async () => setVaults(await listStoredVaults()), []);
  useEffect(() => {
    void refreshVaults();
  }, [refreshVaults]);

  const createVault = useCallback(async (boundAddress: Address, passphrase: string) => {
    const seed = crypto.getRandomValues(new Uint8Array(SEED_LEN));
    const { secretKey, publicKey } = keygenFromSeed(seed);
    const p = buildPayload(secretKey, publicKey, boundAddress, seed);
    seed.fill(0);
    secretKey.fill(0);
    const file = await encryptVault(p, passphrase);
    await saveStoredVault(file);
    setVaults((prev) => [...prev.filter((v) => v.fingerprint !== file.fingerprint || v.boundAddress !== file.boundAddress), file]);
    setActiveVault(file);
    setPayload(p);
    return file;
  }, []);

  const createBackupKey = useCallback(async (boundAddress: Address, passphrase: string) => {
    const seed = crypto.getRandomValues(new Uint8Array(SEED_LEN));
    const { secretKey, publicKey } = keygenFromSeed(seed);
    const p = buildPayload(secretKey, publicKey, boundAddress, seed);
    seed.fill(0);
    secretKey.fill(0);
    const file = await encryptVault(p, passphrase);
    return { file, publicKey: p.publicKey };
  }, []);

  const unlock = useCallback(async (vault: VaultFile, passphrase: string) => {
    const p = await decryptVault(vault, passphrase);
    setActiveVault(vault);
    setPayload(p);
    return p;
  }, []);

  const lock = useCallback(() => setPayload(null), []);

  const importBackup = useCallback(
    async (file: VaultFile, passphrase: string) => {
      const p = await decryptVault(file, passphrase);
      await saveStoredVault(file);
      await refreshVaults();
      setActiveVault(file);
      setPayload(p);
      return file;
    },
    [refreshVaults],
  );

  const exportBackup = useCallback((vault: VaultFile) => JSON.stringify(vault, null, 2), []);

  const importSecretKey = useCallback(
    async (secretKeyHex: Hex, boundAddress: Address, passphrase: string) => {
      const secretKey = hexToBytes(secretKeyHex);
      if (secretKey.length !== SK_LEN) throw new Error('Secret key must be 4032 bytes');
      const publicKey = getPublicKey(secretKey);
      const p = buildPayload(secretKey, publicKey, boundAddress);
      const file = await encryptVault(p, passphrase);
      await saveStoredVault(file);
      await refreshVaults();
      setActiveVault(file);
      setPayload(p);
      return file;
    },
    [refreshVaults],
  );

  const deleteVault = useCallback(
    async (vault: VaultFile) => {
      await deleteStoredVault(vault);
      if (activeVault?.fingerprint === vault.fingerprint) {
        setActiveVault(null);
        setPayload(null);
      }
      await refreshVaults();
    },
    [activeVault, refreshVaults],
  );

  const value = useMemo<KeyringContextValue>(
    () => ({
      vaults,
      activeVault,
      payload,
      unlocked: payload !== null,
      refreshVaults,
      createVault,
      createBackupKey,
      unlock,
      lock,
      importBackup,
      exportBackup,
      importSecretKey,
      deleteVault,
    }),
    [vaults, activeVault, payload, refreshVaults, createVault, createBackupKey, unlock, lock, importBackup, exportBackup, importSecretKey, deleteVault],
  );

  return <KeyringContext.Provider value={value}>{children}</KeyringContext.Provider>;
}

export function useKeyring(): KeyringContextValue {
  const ctx = useContext(KeyringContext);
  if (!ctx) throw new Error('useKeyring must be used inside KeyringProvider');
  return ctx;
}
