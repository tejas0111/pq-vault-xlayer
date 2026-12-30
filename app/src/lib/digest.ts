import { encodeAbiParameters, keccak256, stringToBytes, type Address, type Hex } from 'viem';

export const VAULT_DOMAIN = keccak256(stringToBytes('pq-vault/v1'));

export const VAULT_ACTIONS = {
  Register: 0,
  WithdrawOKB: 1,
  WithdrawUSDT: 2,
  InitiateRotation: 3,
  CancelPending: 4,
  CheckIn: 5,
} as const;

export type VaultActionName = keyof typeof VAULT_ACTIONS;

export interface BuildVaultDigestParams {
  chainId: bigint;
  vault: Address;
  action: VaultActionName;
  account: Address;
  keyHash: Hex;
  token: Address;
  amount: bigint;
  newKeyHash: Hex;
  nonce: bigint;
  deadline: bigint;
}

export function buildVaultDigest(p: BuildVaultDigestParams): Hex {
  return keccak256(
    encodeAbiParameters(
      [
        { type: 'bytes32' },
        { type: 'uint256' },
        { type: 'address' },
        { type: 'uint8' },
        { type: 'address' },
        { type: 'bytes32' },
        { type: 'address' },
        { type: 'uint256' },
        { type: 'bytes32' },
        { type: 'uint256' },
        { type: 'uint256' },
      ],
      [
        VAULT_DOMAIN,
        p.chainId,
        p.vault,
        VAULT_ACTIONS[p.action],
        p.account,
        p.keyHash,
        p.token,
        p.amount,
        p.newKeyHash,
        p.nonce,
        p.deadline,
      ],
    ),
  );
}
