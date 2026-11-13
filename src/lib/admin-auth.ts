/**
 * Edge & Cloudflare Workers compatible Firebase ID Token + Admin Secret verification.
 * Uses Web Crypto (RS256) against Google's SecureToken JWKs so no firebase-admin Node SDK is needed.
 */

const FIREBASE_PROJECT_ID = 'hypermusic-labels';
const JWKS_URL =
  'https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com';

interface JwkKey {
  kid: string;
  kty: string;
  alg?: string;
  use?: string;
  n: string;
  e: string;
}

let cachedJwks: { keys: JwkKey[]; expiresAt: number } | null = null;

function base64UrlToUint8Array(base64Url: string): Uint8Array {
  const padded = base64Url.replace(/-/g, '+').replace(/_/g, '/').padEnd(
    base64Url.length + ((4 - (base64Url.length % 4)) % 4),
    '='
  );
  const binary = atob(padded);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

function decodeJwtPart<T = any>(part: string): T | null {
  try {
    const bytes = base64UrlToUint8Array(part);
    const json = new TextDecoder().decode(bytes);
    return JSON.parse(json) as T;
  } catch {
    return null;
  }
}

async function getFirebaseJwks(): Promise<JwkKey[]> {
  const now = Date.now();
  if (cachedJwks && cachedJwks.expiresAt > now) {
    return cachedJwks.keys;
  }

  const res = await fetch(JWKS_URL, { next: { revalidate: 3600 } });
  if (!res.ok) {
    throw new Error(`Failed to fetch Firebase JWKs (${res.status})`);
  }

  const data = (await res.json()) as { keys?: JwkKey[] };
  const keys = data.keys || [];
  cachedJwks = { keys, expiresAt: now + 3600 * 1000 };
  return keys;
}

export interface VerifiedAdminUser {
  uid: string;
  email?: string;
}

export async function verifyFirebaseIdToken(token: string): Promise<VerifiedAdminUser | null> {
  try {
    const parts = token.split('.');
    if (parts.length !== 3) return null;

    const [headerB64, payloadB64, signatureB64] = parts;
    const header = decodeJwtPart<{ alg?: string; kid?: string }>(headerB64);
    const payload = decodeJwtPart<{
      aud?: string;
      iss?: string;
      sub?: string;
      exp?: number;
      iat?: number;
      auth_time?: number;
      email?: string;
    }>(payloadB64);

    if (!header || !payload || header.alg !== 'RS256' || !header.kid) {
      return null;
    }

    const nowSec = Math.floor(Date.now() / 1000);
    if (
      payload.aud !== FIREBASE_PROJECT_ID ||
      payload.iss !== `https://securetoken.google.com/${FIREBASE_PROJECT_ID}` ||
      !payload.sub ||
      typeof payload.exp !== 'number' ||
      payload.exp <= nowSec ||
      typeof payload.iat !== 'number' ||
      payload.iat > nowSec + 300
    ) {
      return null;
    }

    const keys = await getFirebaseJwks();
    const jwk = keys.find((k) => k.kid === header.kid);
    if (!jwk) return null;

    const cryptoKey = await crypto.subtle.importKey(
      'jwk',
      jwk as JsonWebKey,
      { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' },
      false,
      ['verify']
    );

    const signedData = new TextEncoder().encode(`${headerB64}.${payloadB64}`);
    const signature = base64UrlToUint8Array(signatureB64);

    const isValid = await crypto.subtle.verify(
      'RSASSA-PKCS1-v1_5',
      cryptoKey,
      signature.buffer as ArrayBuffer,
      signedData
    );

    if (!isValid) return null;

    // Optional strict email allowlist if ADMIN_EMAILS is configured
    const allowlistEnv = process.env.ADMIN_EMAILS;
    if (allowlistEnv) {
      const allowed = allowlistEnv
        .split(',')
        .map((e) => e.trim().toLowerCase())
        .filter(Boolean);
      if (allowed.length > 0 && (!payload.email || !allowed.includes(payload.email.toLowerCase()))) {
        return null;
      }
    }

    return { uid: payload.sub, email: payload.email };
  } catch {
    return null;
  }
}

export function timingSafeEqualStr(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return diff === 0;
}

export async function verifyAdminRequest(
  req: Request,
  expectedSecret?: string
): Promise<{ authorized: boolean; user?: VerifiedAdminUser }> {
  const authHeader = req.headers.get('authorization') || '';
  const xAdminSecret = req.headers.get('x-admin-secret') || '';

  const bearerToken = authHeader.startsWith('Bearer ')
    ? authHeader.slice('Bearer '.length).trim()
    : '';

  // 1. Check static server secret if provided and configured
  if (expectedSecret && expectedSecret.length >= 8) {
    if (
      (bearerToken && timingSafeEqualStr(bearerToken, expectedSecret)) ||
      (xAdminSecret && timingSafeEqualStr(xAdminSecret, expectedSecret))
    ) {
      return { authorized: true };
    }
  }

  // 2. Check Firebase ID Token
  if (bearerToken && bearerToken.split('.').length === 3) {
    const user = await verifyFirebaseIdToken(bearerToken);
    if (user) {
      return { authorized: true, user };
    }
  }

  return { authorized: false };
}

export function isSameOriginRequest(req: Request): boolean {
  const rawHost = req.headers.get('x-forwarded-host') || req.headers.get('host');
  if (!rawHost) return false;
  const host = rawHost.split(',')[0].trim();

  const origin = req.headers.get('origin');
  const referer = req.headers.get('referer');

  const matchesHost = (value: string | null) => {
    if (!value) return false;
    try {
      return new URL(value).host === host;
    } catch {
      return false;
    }
  };

  return matchesHost(origin) || matchesHost(referer);
}
