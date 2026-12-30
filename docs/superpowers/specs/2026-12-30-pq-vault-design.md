# PQ Vault — Design Spec

- **Date:** 2026-12-30
- **Status:** Draft — awaiting user approval. No implementation until approved.
- **Hackathon:** X Layer × Pump.fun Post-Quantum Season
- **Deadline:** 2027-01-06 23:59 UTC
- **Working name:** PQ Vault

> **Implementation update (2026-12-30):** After a harsh activity/commercial review, the shipped contract adds a small real activity layer while keeping the security core: caps raised to **20 OKB + 20,000 USDT**, a **PQ Saver SBT** minted on first deposit, and a **daily ML-DSA check-in** with onchain streak/points. The contract and repo code are the source of truth; see `docs/VERIFICATION.md` and `README.md`. Points/SBT have no monetary value.

## 1. One-line pitch

**A capped OKB/USDT savings vault on X Layer where a withdrawal needs both your bound EVM wallet and a valid ML-DSA signature — plus time-delayed PQ-key rotation and recovery.**

The attack this stops: **a stolen EVM key alone cannot drain your savings.**

## 2. Why this exists

### 2.1 What changed after the PQ20 review

We inspected `pq20.org`'s client and signer worker. PQ20 derives its ML-DSA seed deterministically from a wallet signature and a separate password, and already ships an encrypted `.pq20` backup. Therefore a PQ20-focused backup/Shamir product was weak: official backups exist and users can regenerate keys. The PQ20 market is also tiny and likely bot-heavy.

We are pivoting away from PQ20 key backup and from a PQ20 trading frontend.

### 2.2 The real gap

X Layer mainnet has live ML-DSA-65 verification, but:

- Official PQ smart accounts have `isValidSignature`, `getOwnerKeys`, and `ownerCount`, but **no key-rotation selectors**.
- A PQ account user cannot rotate a lost or exposed PQ key without changing accounts.
- There is no simple consumer vault that requires **two independent factors** (EVM wallet + ML-DSA key) to move long-lived savings.
- Official PQ accounts are an account abstraction primitive, not a dual-factor savings product with a social/operational recovery path.

A vault is a better PQ use case than an inscription tool: savings are long-lived, high-value, and worth protecting against a future quantum break and against today's key theft.

### 2.3 Why now

- X Layer ML-DSA-65 precompile is live on mainnet: `0x786c617965720000000000000000000000000100`.
- OKX Wallet's consumer PQ upgrade is still unshipped; users need a way to use PQ today.
- X Layer has deep OKB/USDT liquidity and a live PQ-native community (PQ20, VECT, QFun) that already understands PQ keys.
- The hackathon explicitly rewards mainnet PQ integration, user/onchain activity, commercialization, and completeness.

## 3. Goals and non-goals

### 3.1 Goals (7-day MVP)

- A minimal, non-upgradeable, adminless **PQ Vault** contract on X Layer mainnet.
- Per-user balances in **OKB** and **USDT**.
- **Two-factor withdrawal:** the bound EVM address must submit the transaction (`msg.sender`) **and** provide a valid ML-DSA-65 signature over the withdrawal digest.
- **Key registration:** bind an ML-DSA public-key hash to the account before depositing.
- **Normal rotation:** EVM wallet + current PQ key authorize a new PQ key; 48-hour delay; old PQ key can cancel before finalization.
- **Recovery rotation:** EVM wallet alone can initiate a new PQ key; 7-day delay; current PQ key can cancel permissionlessly before finalization.
- Hard **TVL caps** and a **0.25% withdrawal fee** with an immutable fee recipient.
- Clean frontend: create/import ML-DSA key, register, deposit OKB/USDT, withdraw, rotate/recover, countdown, cancel, finalize, explorer links.
- Foundry test suite covering happy paths and attacks.
- Mainnet deployment, source verification, reproducible verification commands, demo video, hackathon submission.

### 3.2 Non-goals (MVP)

- No yield or Aave/Morpho integration in v1.
- No EVM-owner recovery in v1. If the EVM wallet is lost, funds are frozen (documented limitation).
- No PQ20 trading desk, alerts, Shamir, React SDK, or pricing tiers.
- No admin, owner, upgrade proxy, pause, or arbitrary token support.
- No SLH-DSA support.
- No fiat on/off-ramp, no KYC, no custody of private keys.
- No claim that the contract is audited.

## 4. Target users

### 4.1 Primary: X Layer savers

- Users holding OKB/USDT who want a second, post-quantum factor protecting savings.
- Users who already use PQ20/VECT/QFun keys and understand the risk of key loss.

### 4.2 Secondary: traders locking profits

- X Layer traders who want to move profits into a vault that a stolen hot wallet cannot drain.
- Pump callers earning USDC on Solana can bridge to X Layer USDT; this is a later distribution path, not required for MVP.

### 4.3 B2B / future

- Small treasuries or communities that want a simple capped dual-factor vault.
- Future integrations: yield, white-label vaults, EVM-owner recovery.

## 5. Product surfaces

### 5.1 Web app

1. **Vault**
   - Connect OKX Wallet/MetaMask on chain 196.
   - Show account: PQ key status, OKB balance, USDT balance, total TVL vs cap, pending rotation, accrued fee.
   - Actions: create/import ML-DSA key, register key, deposit OKB, approve+deposit USDT, withdraw OKB/USDT.
2. **Rotation**
   - Initiate normal rotation (generate/import new PQ key; sign with current PQ key; EVM wallet sends; 48h countdown).
   - Initiate recovery (generate/import new PQ key; EVM wallet sends; 7-day countdown).
   - Pending state: countdown, cancel (current PQ key can sign and any relayer can submit), finalize after ETA.
3. **Security / Verify**
   - Explain the two-factor model and limitations.
   - Verify signature locally and on mainnet.
   - Show contract address, digest, precompile result, explorer links.
4. **Docs**
   - How it works, risk disclosures, TVL caps, fee, recovery rules, audit status.

### 5.2 Contract

A single `PQVault` contract described in section 6.

## 6. Contract design

### 6.1 Constants

```solidity
address constant ML_DSA_PRECOMPILE = 0x786c617965720000000000000000000000000100;
address constant USDT = 0x1E4a5963aBFD975d8c9021ce480b42188849D41d; // X Layer USDT, 6 decimals
uint256 constant FEE_BPS = 25;              // 0.25%
uint256 constant BPS_DENOM = 10_000;
uint256 constant MAX_OKB_TVL = 5 ether;     // hard cap, user deposits only
uint256 constant MAX_USDT_TVL = 5_000e6;    // hard cap, 6 decimals
uint64 constant ROTATION_DELAY = 2 days;
uint64 constant RECOVERY_DELAY = 7 days;
bytes32 constant DOMAIN = keccak256("pq-vault/v1");
```

`feeRecipient` is immutable, set in the constructor; no admin or setter.

### 6.2 State

```solidity
enum Action {
    Register,          // 0
    WithdrawOKB,       // 1
    WithdrawUSDT,      // 2
    InitiateRotation,  // 3
    CancelPending      // 4
}

struct Account {
    bytes32 pqKeyHash;        // keccak256(pk); 0 = unregistered
    bytes32 pendingKeyHash;   // new key hash during rotation/recovery
    uint64  pendingEta;       // timestamp when finalize is allowed
    uint8   pendingKind;      // 0 none, 1 normal rotation, 2 recovery
    uint256 pqNonce;          // increments on every PQ-authorized action
    uint256 okbBalance;
    uint256 usdtBalance;
}

mapping(address => Account) public accounts;
uint256 public totalOkb;          // sum of user OKB balances
uint256 public totalUsdt;         // sum of user USDT balances
uint256 public accruedFeesOkb;    // fees claimable by feeRecipient
uint256 public accruedFeesUsdt;
address public immutable feeRecipient;
```

Invariants:

- `address(this).balance >= totalOkb + accruedFeesOkb` (extra OKB can be stuck; never less).
- `USDT.balanceOf(address(this)) >= totalUsdt + accruedFeesUsdt`.
- `totalOkb <= MAX_OKB_TVL`; `totalUsdt <= MAX_USDT_TVL`.
- User balances only change via deposit/withdraw; fees only via withdrawal/claim.
- No function can change `feeRecipient`, caps, or code.

### 6.3 Digest

All PQ-authorized actions use one digest shape:

```solidity
keccak256(abi.encode(
    DOMAIN,
    block.chainid,
    address(this),
    action,        // uint8 enum
    account,       // address that owns the account
    keyHash,       // keccak256(pk) for the signing key
    token,         // address(0) for OKB; USDT for USDT; 0 for register/rotation/cancel
    amount,        // withdrawal amount; 0 otherwise
    newKeyHash,    // new key hash for rotation; pending hash for cancel; 0 otherwise
    nonce,         // account.pqNonce at signing time
    deadline       // block.timestamp <= deadline
));
```

The ML-DSA-65 signature is over this 32-byte digest. The contract calls the precompile with `pk || sig || digest` and requires the 32-byte word to be `1`.

### 6.4 Functions

```solidity
constructor(address _feeRecipient);

// Register a PQ key for msg.sender. Requires pqKeyHash == 0.
function registerPQKey(bytes calldata pk, bytes calldata sig, uint256 deadline) external;

// Deposits require a registered PQ key.
function depositOKB() external payable;
function depositUSDT(uint256 amount) external;

// Withdrawals require msg.sender (bound EVM account) + valid ML-DSA signature.
function withdrawOKB(uint256 amount, bytes calldata pk, bytes calldata sig, uint256 deadline) external;
function withdrawUSDT(uint256 amount, bytes calldata pk, bytes calldata sig, uint256 deadline) external;

// Normal rotation: EVM wallet + current PQ key; 48h delay.
function initiateRotation(bytes calldata newPk, bytes calldata pk, bytes calldata sig, uint256 deadline) external;

// Recovery rotation: EVM wallet alone; 7-day delay.
function initiateRecovery(bytes calldata newPk) external;

// Permissionless cancellation using the current PQ key. Only before pendingEta.
function cancelPending(address account, bytes calldata pk, bytes calldata sig, uint256 deadline) external;

// Permissionless finalization after pendingEta.
function finalizePending(address account) external;

// Fee recipient only.
function claimFees(address token) external;

// Views / helpers.
function quoteFee(uint256 amount) external pure returns (uint256);
function getAccount(address account) external view returns (Account memory);
```

### 6.5 Flow rules

**Register**

- `pqKeyHash` must be 0.
- `pk.length == 1952`, `sig.length == 3309`.
- Digest: `Register`, `account = msg.sender`, `keyHash = keccak256(pk)`, `token = 0`, `amount = 0`, `newKeyHash = 0`, `nonce = 0`, `deadline`.
- Verify; set `pqKeyHash = keccak256(pk)`; set `pqNonce = 1`.

**Deposit**

- Requires `pqKeyHash != 0`.
- `depositOKB`: `msg.value > 0`; cap check; credit; `totalOkb += msg.value`.
- `depositUSDT`: approve first; transferFrom; measure received balance delta; require received == amount; cap check; credit; `totalUsdt += received`.

**Withdraw**

- `msg.sender` must have `pqKeyHash != 0` and enough balance.
- `amount > 0`; `deadline` valid; `pk.length/sig.length` valid; `keccak256(pk) == pqKeyHash`.
- Digest: `WithdrawOKB` or `WithdrawUSDT`, `account = msg.sender`, `keyHash = pqKeyHash`, `token = 0` or USDT, `amount`, `newKeyHash = 0`, `nonce = pqNonce`, `deadline`.
- Verify; increment `pqNonce`; compute `fee = amount * FEE_BPS / BPS_DENOM`; `net = amount - fee`; decrement user balance and total; accrue fee; send net to `msg.sender`; nonReentrant.
- If transfer fails, revert everything.

**Normal rotation**

- `pendingKeyHash == 0`.
- `newPk.length == 1952`; `newHash = keccak256(newPk)`; `newHash != 0 && newHash != pqKeyHash`.
- Digest: `InitiateRotation`, `account = msg.sender`, `keyHash = pqKeyHash`, `token = 0`, `amount = 0`, `newKeyHash = newHash`, `nonce = pqNonce`, `deadline`.
- Verify with current PQ key; increment nonce; set `pendingKeyHash = newHash`, `pendingEta = now + ROTATION_DELAY`, `pendingKind = 1`.

**Recovery rotation**

- `pendingKeyHash == 0`; `newPk.length == 1952`; `newHash != 0 && newHash != pqKeyHash`.
- `msg.sender` is the EVM owner; no PQ signature.
- Increment `pqNonce` (invalidates pre-signed old-key authorizations); set pending; `pendingEta = now + RECOVERY_DELAY`; `pendingKind = 2`.
- Old PQ key can cancel before ETA. A stolen EVM key can initiate recovery to its own key, but the old PQ key holder can cancel permissionlessly during 7 days.

**Cancel pending**

- Permissionless submission; `account` is the vault owner.
- `pendingKeyHash != 0`; `block.timestamp < pendingEta`.
- `keccak256(pk) == account.pqKeyHash`.
- Digest: `CancelPending`, `account`, `keyHash`, `token = 0`, `amount = 0`, `newKeyHash = pendingKeyHash`, `nonce`, `deadline`.
- Verify; increment nonce; clear pending; emit.

**Finalize pending**

- Permissionless; `pendingKeyHash != 0`; `block.timestamp >= pendingEta`.
- Set `pqKeyHash = pendingKeyHash`; clear pending; increment nonce; emit.

**Claim fees**

- Only `feeRecipient`; `token` must be `address(0)` or USDT; transfer accrued fees; nonReentrant.

### 6.6 Reentrancy and transfer safety

- Use a simple `nonReentrant` modifier on `depositUSDT`, `withdrawOKB`, `withdrawUSDT`, `claimFees`.
- Checks-effects-interactions order for withdrawals and fee claims.
- `withdrawOKB` uses `call{value: net}("")` and requires success.
- USDT transfers require return value `true`; deposits measure actual received amount.
- `receive()` reverts to avoid accidental OKB; `fallback()` reverts.

### 6.7 Events

```solidity
event KeyRegistered(address indexed account, bytes32 indexed keyHash);
event Deposited(address indexed account, address indexed token, uint256 amount);
event Withdrawn(address indexed account, address indexed token, uint256 amount, uint256 fee, uint256 nonce);
event RotationInitiated(address indexed account, bytes32 indexed oldKeyHash, bytes32 indexed newKeyHash, uint8 kind, uint64 eta);
event RotationCancelled(address indexed account, bytes32 indexed cancelledKeyHash);
event RotationFinalized(address indexed account, bytes32 indexed oldKeyHash, bytes32 indexed newKeyHash);
event FeesClaimed(address indexed recipient, address indexed token, uint256 amount);
```

## 7. Security and threat model

### 7.1 Assets

- OKB and USDT in the vault.
- The bound EVM private key (never handled by the app).
- The ML-DSA secret key (handled locally by the frontend).

### 7.2 Threats and mitigations

| Threat | Mitigation |
|---|---|
| Stolen EVM key alone | Cannot withdraw (needs PQ signature) or initiate normal rotation (needs current PQ key). Can initiate recovery, but the current PQ key can cancel within 7 days. |
| Stolen PQ key alone | Cannot send the transaction from the bound EVM account; cannot withdraw. |
| Stolen EVM key + stolen PQ key | Funds can be withdrawn; no mechanism can stop both factors being compromised. Accept. |
| Lost PQ key | EVM owner initiates recovery; 7-day delay; finalize with new PQ key. |
| Lost EVM key | Funds are frozen in v1; documented limitation. No EVM-owner recovery in MVP. |
| Replay / cross-chain | Digest includes chain id, vault address, action, account, key hash, token, amount, new key hash, nonce, deadline. |
| Stale nonce / failed tx | Frontend reads `pqNonce` before every signature; contract increments on success. |
| Reentrancy | `nonReentrant`; CEI; USDT return checks. |
| Integer issues | Solidity 0.8 checked arithmetic; fee computed before net; amount <= balance. |
| TVL cap bypass | Global `totalOkb`/`totalUsdt` caps checked on deposit; no admin increase. |
| Fee recipient abuse | `feeRecipient` immutable; can only claim accrued fees; cannot touch user balances. |
| Malicious token | Only hard-coded USDT; no arbitrary token calls. |
| Phishing clone | Open-source app; contract address shown; no seed/private-key requests; users should verify code/address. |
| Unaudited code | Explicit disclosure; hard TVL cap; no admin/upgrade; Foundry tests; source verification. |

### 7.3 Explicit limitations

- Not audited. Use small amounts; TVL capped.
- No yield. This is a security vault, not an investment product.
- If the EVM key is lost, funds are frozen in v1.
- If both EVM and PQ keys are stolen, funds can be taken.
- Recovery has a 7-day delay; a stolen EVM key can initiate recovery, and the user must cancel with the PQ key within the window. If the PQ key is also lost, the attacker can finalize.
- Normal rotation has a 48-hour delay; old PQ key can cancel before ETA.
- No onchain identity/SBT; no social recovery; no guardians.
- Smart contract risk; USDT issuer risk; X Layer network/RPC risk.

## 8. Frontend and key management

### 8.1 Stack

- Vite + React + TypeScript + Tailwind CSS.
- viem + EIP-6963 wallet discovery (OKX Wallet, MetaMask, Rabby).
- `@noble/post-quantum@0.7.1` / `@noble/hashes@2.4.0` via vendored official ML-DSA module; FIPS 204 pure, empty context.
- Local encrypted ML-DSA vault: AES-256-GCM + scrypt (or PBKDF2; pick one and document); IndexedDB via `idb-keyval`.
- No Shamir, no React SDK, no backend, no server-side key storage.
- Foundry for contract tests/deploy.

### 8.2 Key management

- Create a 32-byte seed from `crypto.getRandomValues`; derive ML-DSA-65 keypair; store encrypted locally.
- Import a 32-byte seed or 4032-byte secret key (hex); optional later: `.pq20` backup import to reuse a PQ20 key.
- Export encrypted backup file; import with passphrase. No Shamir.
- Lock on reload; auto-lock after 10 minutes; never log secret material.
- The frontend must not ask for the EVM seed/private key.

### 8.3 UX flows

1. Connect wallet; switch to chain 196.
2. Create/import PQ key.
3. Register key: show digest, sign with ML-DSA, send `registerPQKey` via EVM wallet; wait for receipt.
4. Deposit OKB or approve+deposit USDT; show cap usage.
5. Withdraw: enter amount; show fee/net; sign digest with PQ key; EVM wallet sends; wait; show explorer link.
6. Rotate:
   - Normal: generate/import new key; sign with old key; EVM sends; show 48h countdown.
   - Recovery: generate/import new key; EVM sends; show 7-day countdown.
   - Pending panel: countdown; “Cancel” signs with current key and submits from any connected address (permissionless); “Finalize” enabled after ETA.
7. Security page: explain two-factor model, limitations, contract address, verification.

## 9. Business model

- **Withdrawal fee:** 0.25% of withdrawn amount, accrued in the contract and claimable by the immutable `feeRecipient`. No fee on deposits.
- **Future:** yield share (e.g., 10% of yield if integrated with Aave/Morpho), white-label vaults, enterprise/treasury versions.
- **Caps:** 5 OKB and 5,000 USDT user deposits for the beta; limits loss and demonstrates the product. Caps are immutable.
- No token launch, no fake revenue, no subscriptions.
- At beta cap, maximum annualized fee revenue is tiny; the point is a working, honest product and a path to yield/treasury fees. Do not fabricate traction.

## 10. Go-to-market (7 days)

1. **X Layer/PQ communities:** post a demo thread in X Layer, PQ20, VECT, and QFun communities: “A stolen EVM key can't drain your OKB/USDT. Capped beta, open-source, 2-of-2 with ML-DSA + time-delayed rotation.”
2. **Hackathon channels:** post in the support Telegram and tag X Layer; ask for feedback/feature.
3. **PQ20 holders:** explain that they can use an ML-DSA key (and later import their PQ20 key) to protect savings; target the active PQ20 community.
4. **Pump/trader communities:** pitch “lock your profits behind a PQ key”; no fake engagement.
5. **Build in public:** daily updates with real contract/tx links.

Realistic targets:
- 10–30 unique depositors; 20–100 mainnet transactions (register, deposit, withdraw, rotate/cancel/finalize).
- TVL within the hard cap (5 OKB + 5,000 USDT); no promise of large TVL.
- 1–3 successful rotation/recovery tests on mainnet (small balances).
- 1 audit-style community review/feedback; no claim of audit.

## 11. Seven-day execution plan

| Day | Date | Deliverable |
|---|---|---|
| 0 | Dec 30 | Spec approval; new repo; contract interface + Foundry tests skeleton. |
| 1 | Dec 31 | `PQVault.sol` complete; Forge tests: register, deposit, withdraw, fee, caps, unauthorized, replay, rotation, recovery, cancel, finalize, reentrancy. |
| 2 | Jan 1 | Deploy to X Layer mainnet; verify source; run mainnet smoke tests (register/deposit/withdraw small amount after approval). |
| 3 | Jan 2 | Frontend: wallet connect, key vault, register, account state, deposit/withdraw. |
| 4 | Jan 3 | Frontend rotation/recovery/pending/cancel/finalize; security page. |
| 5 | Jan 4 | End-to-end mainnet demo with small cap; record tx links; community launch. |
| 6 | Jan 5 | Bug fixes, docs, README, verification script, demo video, submission draft. |
| 7 | Jan 6 | Final checks; submit Google Form before 23:59 UTC. |

## 12. Verification and acceptance

### 12.1 Contract tests (Foundry)

- Register: valid signature succeeds; wrong length, wrong signature, duplicate registration, expired deadline fail.
- Deposit: unregistered fails; zero amount fails; cap exceeded fails; OKB/USDT balances and totals correct.
- Withdraw: valid EVM+PQ succeeds; missing/wrong PQ signature fails; wrong EVM sender fails; insufficient balance fails; expired deadline fails; replay nonce fails; fee/net correct; totals and contract balance reconcile.
- Rotation: normal requires EVM + old PQ; delayed finalize only after 48h; cancel by old PQ before eta; old key invalid after finalize; new key works.
- Recovery: EVM-only initiate; 7-day delay; old PQ can cancel; finalize after eta; old key invalid after finalize.
- Attack: stolen EVM cannot withdraw; stolen EVM cannot normal-rotate; stolen EVM recovery can be canceled by PQ; stolen PQ cannot withdraw from another address; TVL cap; fee recipient cannot withdraw user funds; reentrancy test with malicious receiver (if feasible).
- Invariants: `address(this).balance >= totalOkb + accruedFeesOkb`; USDT balance >= totalUsdt + accruedFeesUsdt; totals <= caps.

### 12.2 Mainnet verification

- Verified contract address on Sourcify/OKX explorer.
- Tx hashes: deploy, register, deposit OKB, deposit USDT, withdraw OKB, withdraw USDT, initiate rotation, cancel, finalize/recovery.
- `cast call` / script to read `accounts(address)`, totals, caps, `quoteFee`.
- Frontend flows reproduce on mainnet with a small deposit (user approval required before spending).
- Demo video (2–3 min) shows: register, deposit, attempted withdrawal without PQ (fails), withdrawal with EVM+PQ (succeeds), rotation/recovery countdown and cancel.

## 13. Risks and open questions

1. **Unaudited custody contract:** biggest risk. Mitigate with minimal code, no admin/upgrade, hard caps, Foundry tests, source verification, explicit disclosure. Do not accept large deposits.
2. **User trust/phishing:** a new site asking users to deposit into a new contract is a hard sell. Open-source client, verified contract, small cap, clear demo, and direct explorer links help but do not eliminate risk.
3. **No yield:** users may prefer holding in their wallet. The pitch is theft resistance and recovery, not APY; later yield integration can improve.
4. **EVM key loss:** funds frozen in v1. Document; consider EVM-owner recovery with a longer delay in a later version.
5. **Recovery race:** if both keys are compromised, or old PQ key is lost while attacker controls EVM, attacker can finalize recovery. Document; 7-day window gives old PQ key time to cancel when available.
6. **USDT specifics:** approve/transferFrom; verify USDT address/decimals on mainnet before deployment; test deposit/withdraw.
7. **Gas/calldata:** ML-DSA signatures are ~5.3 KB; measure actual gas; UI shows estimated cost.
8. **Traction:** 10–30 users and cap TVL is realistic; do not fabricate. If no users, submit the working mainnet product and honest metrics.
9. **Legal/regulatory:** non-custodial smart contract; no fiat; no promise of yield; disclaimers. If yield is added later, review legal implications.
10. **Deadline:** deploy and mainnet smoke test by Jan 2; leave buffer for frontend/demo/submission.

## 14. References

- PQ20 key derivation inspection: `pq20.org/assets/signer.worker-CBJAFOg7.js`; `scope = "PQ-20 inscription identity v1 ..."`; `PBKDF2(password, scope + " " + signature, 600000, SHA-256, 32)`; `.pq20` AES-GCM backup.
- PQ20 contract: `0x5eeF9bF8BD20bc54C3c87860bD380B549B4460A4`.
- ML-DSA-65 precompile: `0x786c617965720000000000000000000000000100`.
- X Layer USDT: `0x1E4a5963aBFD975d8c9021ce480b42188849D41d` (verified `symbol() = USDT`, `decimals() = 6`).
- Official SmartWallet (no rotation selectors): `0x43A76c37D4F3fEc4103d501d35DebACA011dD3B5`.
- Official PQ Factory: `0x44bCF038Bd03138dF5BF3C04A668eb750493753e`.
- Official Validator: `0xB3d185adc428f5D00A7f9DC093C57e824567D750`.
- Hackathon: `https://web3.okx.com/xlayer/build-x-series`.
- Registration: `https://forms.gle/gqpuhsQB2zLU67A39`.
- Support Telegram: `https://t.me/+-7ouB60aYig2MmM1`.

## 15. Approval

- [ ] User approves this spec and scope.
- [ ] After approval: write implementation plan (`writing-plans`), then build.

**No code, contracts, or deployment before this spec is approved.**
