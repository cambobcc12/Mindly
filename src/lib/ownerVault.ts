import { doc, getDoc, serverTimestamp, setDoc, updateDoc } from 'firebase/firestore';
import type { OwnerVaultRecord } from '../types';
import { db, handleFirestoreError, OperationType } from './firebase';

const VAULT_DOC_PATH = 'ownerSecurity/vault';
const DEFAULT_ITERATIONS = 250000;
const MAX_FAILED_ATTEMPTS = 5;
const LOCKOUT_MS = 15 * 60 * 1000;

export const OWNER_EMAILS = [
  'rovistarbot@gmail.com',
  'swen93562@gmail.com',
  'rokikacambo@gmail.com',
] as const;

export function isOwnerEmail(email: string, emailVerified: boolean): boolean {
  if (!emailVerified) return false;
  const normalized = email.trim().toLowerCase();
  return (OWNER_EMAILS as readonly string[]).includes(normalized);
}

function bytesToHex(bytes: Uint8Array): string {
  return Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

function hexToBytes(hex: string): Uint8Array {
  const clean = hex.trim();
  const out = new Uint8Array(clean.length / 2);
  for (let i = 0; i < out.length; i++) {
    out[i] = parseInt(clean.slice(i * 2, i * 2 + 2), 16);
  }
  return out;
}

function timingSafeEqualHex(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return diff === 0;
}

async function derivePasscodeHash(
  passcode: string,
  saltBytes: Uint8Array,
  iterations: number,
): Promise<string> {
  const enc = new TextEncoder();
  const keyMaterial = await window.crypto.subtle.importKey(
    'raw',
    enc.encode(passcode.trim()),
    { name: 'PBKDF2' },
    false,
    ['deriveBits'],
  );
  const derivedBits = await window.crypto.subtle.deriveBits(
    {
      name: 'PBKDF2',
      salt: new Uint8Array(saltBytes),
      iterations,
      hash: 'SHA-256',
    },
    keyMaterial,
    256,
  );
  return bytesToHex(new Uint8Array(derivedBits));
}

export function generateStrongOwnerPasscode(): string {
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789abcdefghijkmnopqrstuvwxyz!@#$%&*';
  const rand = new Uint8Array(16);
  window.crypto.getRandomValues(rand);
  const chars = Array.from(rand).map((b) => alphabet[b % alphabet.length]);
  return `SSTR-${chars.slice(0, 4).join('')}-${chars.slice(4, 8).join('')}-${chars.slice(8, 12).join('')}-${chars.slice(12, 16).join('')}`;
}

export function isPasscodeStrongEnough(code: string): boolean {
  const trimmed = code.trim();
  return trimmed.length >= 10 && trimmed.length <= 128;
}

export async function fetchOwnerVault(): Promise<OwnerVaultRecord | null> {
  try {
    const snap = await getDoc(doc(db, 'ownerSecurity', 'vault'));
    if (!snap.exists()) return null;
    const data = snap.data();
    return {
      saltHex: data.saltHex ?? '',
      hashHex: data.hashHex ?? '',
      iterations: typeof data.iterations === 'number' ? data.iterations : DEFAULT_ITERATIONS,
      failedAttempts: typeof data.failedAttempts === 'number' ? data.failedAttempts : 0,
      lockedUntilMs: typeof data.lockedUntilMs === 'number' ? data.lockedUntilMs : 0,
      updatedAt: data.updatedAt ?? null,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, VAULT_DOC_PATH);
  }
}

export async function setupOrRotateOwnerPasscode(newPasscode: string): Promise<OwnerVaultRecord> {
  const saltBytes = new Uint8Array(32);
  window.crypto.getRandomValues(saltBytes);
  const saltHex = bytesToHex(saltBytes);
  const hashHex = await derivePasscodeHash(newPasscode, saltBytes, DEFAULT_ITERATIONS);

  try {
    await setDoc(doc(db, 'ownerSecurity', 'vault'), {
      saltHex,
      hashHex,
      iterations: DEFAULT_ITERATIONS,
      failedAttempts: 0,
      lockedUntilMs: 0,
      updatedAt: serverTimestamp(),
    });
    return {
      saltHex,
      hashHex,
      iterations: DEFAULT_ITERATIONS,
      failedAttempts: 0,
      lockedUntilMs: 0,
      updatedAt: null,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, VAULT_DOC_PATH);
  }
}

export type VerifyResult =
  | { ok: true }
  | { ok: false; reason: 'locked'; lockedUntilMs: number }
  | { ok: false; reason: 'wrong'; remainingAttempts: number }
  | { ok: false; reason: 'missing' };

export async function verifyOwnerPasscode(candidate: string): Promise<VerifyResult> {
  const vault = await fetchOwnerVault();
  if (!vault || !vault.saltHex || !vault.hashHex) return { ok: false, reason: 'missing' };

  const now = Date.now();
  if (vault.lockedUntilMs > now) {
    return { ok: false, reason: 'locked', lockedUntilMs: vault.lockedUntilMs };
  }

  const saltBytes = hexToBytes(vault.saltHex);
  const computedHex = await derivePasscodeHash(candidate, saltBytes, vault.iterations);

  if (timingSafeEqualHex(computedHex, vault.hashHex)) {
    if (vault.failedAttempts > 0 || vault.lockedUntilMs > 0) {
      try {
        await updateDoc(doc(db, 'ownerSecurity', 'vault'), {
          failedAttempts: 0,
          lockedUntilMs: 0,
          updatedAt: serverTimestamp(),
        });
      } catch {
        // non-blocking counter reset
      }
    }
    return { ok: true };
  }

  const nextAttempts = vault.failedAttempts + 1;
  const shouldLock = nextAttempts >= MAX_FAILED_ATTEMPTS;
  const nextLockedUntil = shouldLock ? now + LOCKOUT_MS : 0;

  try {
    await updateDoc(doc(db, 'ownerSecurity', 'vault'), {
      failedAttempts: shouldLock ? 0 : nextAttempts,
      lockedUntilMs: nextLockedUntil,
      updatedAt: serverTimestamp(),
    });
  } catch {
    // non-blocking
  }

  if (shouldLock) {
    return { ok: false, reason: 'locked', lockedUntilMs: nextLockedUntil };
  }

  return {
    ok: false,
    reason: 'wrong',
    remainingAttempts: Math.max(0, MAX_FAILED_ATTEMPTS - nextAttempts),
  };
}
