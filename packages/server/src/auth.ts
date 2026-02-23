import crypto from 'node:crypto';
import { SignJWT, jwtVerify, type JWTPayload } from 'jose';

const NONCE_TTL_MS = 5 * 60 * 1000; // 5 minutes

interface NonceEntry {
  nonce: string;
  expires: number;
}

const nonceStore = new Map<string, NonceEntry>();

function getSecret(): Uint8Array {
  const hex = process.env.JWT_SECRET;
  if (!hex) throw new Error('JWT_SECRET not set');
  return new Uint8Array(Buffer.from(hex, 'hex'));
}

export function createNonce(address: string): { nonce: string; message: string } {
  const nonce = crypto.randomBytes(16).toString('hex');
  const key = address.toLowerCase();
  nonceStore.set(key, { nonce, expires: Date.now() + NONCE_TTL_MS });
  return { nonce, message: buildSignInMessage(address, nonce) };
}

export function consumeNonce(address: string, nonce: string): boolean {
  const key = address.toLowerCase();
  const entry = nonceStore.get(key);
  if (!entry) return false;
  if (entry.nonce !== nonce) return false;
  if (Date.now() > entry.expires) {
    nonceStore.delete(key);
    return false;
  }
  nonceStore.delete(key);
  return true;
}

function buildSignInMessage(address: string, nonce: string): string {
  return `Sign in to Token Rewards\n\nAddress: ${address}\nNonce: ${nonce}`;
}

export async function issueToken(address: string): Promise<string> {
  return new SignJWT({ sub: address.toLowerCase() })
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime('7d')
    .sign(getSecret());
}

export async function verifyToken(token: string): Promise<JWTPayload> {
  const { payload } = await jwtVerify(token, getSecret());
  return payload;
}
