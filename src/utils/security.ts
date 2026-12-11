import { Product, ShopSettings } from '../types/bakery';

const FALLBACK_IMAGE = 'images/cake-chocolate-truffle.jpg';
const SESSION_TTL_MS = 30 * 60 * 1000;
const LOCKOUT_KEY = 'shakti_bakers_admin_lockout_v1';
const SESSION_SECRET_KEY = 'shakti_bakers_session_secret_v1';
const MAX_FAILED_ATTEMPTS = 5;
const LOCKOUT_DURATION_MS = 60 * 1000;

const DANGEROUS_KEYS = new Set(['__proto__', 'constructor', 'prototype']);

export function bytesToHex(bytes: Uint8Array): string {
  return Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

export function hexToBytes(hex: string): Uint8Array {
  const clean = hex.trim();
  const len = Math.floor(clean.length / 2);
  const out = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    out[i] = parseInt(clean.slice(i * 2, i * 2 + 2), 16) || 0;
  }
  return out;
}

export function randomHex(byteLength = 16): string {
  const arr = new Uint8Array(byteLength);
  if (typeof crypto !== 'undefined' && typeof crypto.getRandomValues === 'function') {
    crypto.getRandomValues(arr);
  } else {
    for (let i = 0; i < byteLength; i++) {
      arr[i] = Math.floor(Math.random() * 256);
    }
  }
  return bytesToHex(arr);
}

export function timingSafeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return diff === 0;
}

function fallbackDigest(input: string): string {
  let h1 = 0xdeadbeef;
  let h2 = 0x41c6ce57;
  for (let i = 0; i < input.length; i++) {
    const ch = input.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 2654435761);
    h2 = Math.imul(h2 ^ ch, 1597334677);
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  return (h2 >>> 0).toString(16).padStart(8, '0') + (h1 >>> 0).toString(16).padStart(8, '0');
}

export async function hashPin(
  pin: string,
  existingSalt?: string
): Promise<{ hash: string; salt: string }> {
  const cleanPin = pin.trim();
  const salt = existingSalt || randomHex(16);

  if (typeof crypto !== 'undefined' && crypto.subtle) {
    try {
      const enc = new TextEncoder();
      const keyMaterial = await crypto.subtle.importKey(
        'raw',
        enc.encode(cleanPin),
        'PBKDF2',
        false,
        ['deriveBits']
      );
      const saltBytes = hexToBytes(salt);
      const saltBuffer = new Uint8Array(saltBytes).buffer;
      const derived = await crypto.subtle.deriveBits(
        {
          name: 'PBKDF2',
          salt: saltBuffer,
          iterations: 100000,
          hash: 'SHA-256',
        },
        keyMaterial,
        256
      );
      return { hash: bytesToHex(new Uint8Array(derived)), salt };
    } catch {
      // Fallback for non-secure contexts
    }
  }

  let acc = `${salt}:${cleanPin}`;
  for (let i = 0; i < 1000; i++) {
    acc = fallbackDigest(`${acc}:${i}`);
  }
  return { hash: `fb_${acc}`, salt };
}

export async function verifyPinHash(
  pin: string,
  storedHash?: string,
  storedSalt?: string
): Promise<boolean> {
  if (!storedHash || !storedSalt) return false;
  const { hash } = await hashPin(pin, storedSalt);
  return timingSafeEqual(hash, storedHash);
}

function getSessionSecret(): string {
  try {
    let secret = sessionStorage.getItem(SESSION_SECRET_KEY);
    if (!secret) {
      secret = randomHex(24);
      sessionStorage.setItem(SESSION_SECRET_KEY, secret);
    }
    return secret;
  } catch {
    return 'ephemeral';
  }
}

export function createSignedSessionPayload(): string {
  const nonce = randomHex(12);
  const exp = Date.now() + SESSION_TTL_MS;
  const sig = fallbackDigest(`${getSessionSecret()}:${nonce}:${exp}`);
  return JSON.stringify({ nonce, exp, sig });
}

export function verifySignedSessionPayload(raw: string | null): boolean {
  if (!raw) return false;
  try {
    const parsed = JSON.parse(raw) as { nonce?: string; exp?: number; sig?: string };
    if (!parsed || typeof parsed.nonce !== 'string' || typeof parsed.exp !== 'number' || typeof parsed.sig !== 'string') {
      return false;
    }
    if (Date.now() > parsed.exp) return false;
    const expected = fallbackDigest(`${getSessionSecret()}:${parsed.nonce}:${parsed.exp}`);
    return timingSafeEqual(parsed.sig, expected);
  } catch {
    return false;
  }
}

export function getLoginLockoutRemainingMs(): number {
  try {
    const raw = sessionStorage.getItem(LOCKOUT_KEY);
    if (!raw) return 0;
    const parsed = JSON.parse(raw) as { attempts?: number; lockedUntil?: number };
    if (parsed.lockedUntil && Date.now() < parsed.lockedUntil) {
      return parsed.lockedUntil - Date.now();
    }
    if (parsed.lockedUntil && Date.now() >= parsed.lockedUntil) {
      sessionStorage.removeItem(LOCKOUT_KEY);
    }
    return 0;
  } catch {
    return 0;
  }
}

export function recordFailedLoginAttempt(): { locked: boolean; remainingSeconds: number; attemptsLeft: number } {
  try {
    const raw = sessionStorage.getItem(LOCKOUT_KEY);
    const parsed = raw ? (JSON.parse(raw) as { attempts?: number; lockedUntil?: number }) : {};
    const attempts = (parsed.attempts || 0) + 1;
    if (attempts >= MAX_FAILED_ATTEMPTS) {
      const lockedUntil = Date.now() + LOCKOUT_DURATION_MS;
      sessionStorage.setItem(LOCKOUT_KEY, JSON.stringify({ attempts, lockedUntil }));
      return {
        locked: true,
        remainingSeconds: Math.ceil(LOCKOUT_DURATION_MS / 1000),
        attemptsLeft: 0,
      };
    }
    sessionStorage.setItem(LOCKOUT_KEY, JSON.stringify({ attempts }));
    return {
      locked: false,
      remainingSeconds: 0,
      attemptsLeft: MAX_FAILED_ATTEMPTS - attempts,
    };
  } catch {
    return { locked: false, remainingSeconds: 0, attemptsLeft: MAX_FAILED_ATTEMPTS };
  }
}

export function clearFailedLoginAttempts(): void {
  try {
    sessionStorage.removeItem(LOCKOUT_KEY);
  } catch {
    // ignore storage errors
  }
}

export function isValidImageUrl(rawUrl: string): boolean {
  const trimmed = (rawUrl || '').trim();
  if (!trimmed) return false;

  if (/^data:image\/(png|jpeg|jpg|webp|gif);base64,[a-zA-Z0-9+/=\s]+$/i.test(trimmed)) {
    return true;
  }

  if (/^(images\/|\.\/images\/)[a-zA-Z0-9_./-]+$/i.test(trimmed) && !trimmed.includes('..')) {
    return true;
  }

  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export function sanitizeImageUrl(rawUrl: string | undefined, fallback = FALLBACK_IMAGE): string {
  if (!rawUrl) return fallback;
  const trimmed = rawUrl.trim();
  return isValidImageUrl(trimmed) ? trimmed : fallback;
}

export function sanitizeExternalUrl(rawUrl: string | undefined, fallback = '#'): string {
  if (!rawUrl) return fallback;
  const trimmed = rawUrl.trim();
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
  } catch {
    // invalid URL
  }
  return fallback;
}

export function sanitizeTelHref(rawPhone: string | undefined): string {
  const cleaned = String(rawPhone || '').replace(/[^\d+]/g, '');
  if (!cleaned) return 'tel:';
  const normalized = cleaned.startsWith('+')
    ? `+${cleaned.slice(1).replace(/\+/g, '')}`
    : cleaned.replace(/\+/g, '');
  return `tel:${normalized}`;
}

export function stripDangerousKeys<T>(value: T): T {
  if (Array.isArray(value)) {
    return value.map((item) => stripDangerousKeys(item)) as unknown as T;
  }
  if (value && typeof value === 'object') {
    const clean: Record<string, unknown> = {};
    for (const [key, val] of Object.entries(value as Record<string, unknown>)) {
      if (DANGEROUS_KEYS.has(key)) continue;
      clean[key] = stripDangerousKeys(val);
    }
    return clean as T;
  }
  return value;
}

export function sanitizeImportedCatalog(raw: unknown): {
  products?: Product[];
  categories?: string[];
  settings?: Partial<ShopSettings>;
} {
  const safe = stripDangerousKeys(raw);
  if (!safe || typeof safe !== 'object' || Array.isArray(safe)) {
    throw new Error('Invalid catalog JSON structure.');
  }
  const data = safe as Record<string, unknown>;
  const result: {
    products?: Product[];
    categories?: string[];
    settings?: Partial<ShopSettings>;
  } = {};

  if (Array.isArray(data.products)) {
    result.products = data.products
      .filter((p): p is Product => Boolean(p && typeof p === 'object' && typeof (p as Product).name === 'string'))
      .slice(0, 500)
      .map((p) => ({
        ...p,
        name: String(p.name).slice(0, 140),
        category: String(p.category || 'Birthday Cakes').slice(0, 80),
        description: String(p.description || '').slice(0, 800),
        image: sanitizeImageUrl(p.image),
        weights: Array.isArray(p.weights)
          ? p.weights
              .filter((w) => w && Number(w.price) > 0 && Number(w.value) > 0)
              .slice(0, 20)
          : [],
        flavors: Array.isArray(p.flavors)
          ? p.flavors.map((f) => String(f).slice(0, 60)).slice(0, 30)
          : ['Classic'],
      }))
      .filter((p) => p.weights.length > 0);
  }

  if (Array.isArray(data.categories)) {
    result.categories = data.categories
      .filter((c): c is string => typeof c === 'string' && c.trim().length > 0)
      .map((c) => c.trim().slice(0, 80))
      .slice(0, 50);
  }

  if (data.settings && typeof data.settings === 'object' && !Array.isArray(data.settings)) {
    const rawSettings = { ...(data.settings as Record<string, unknown>) };
    // Never overwrite owner auth credentials from an imported catalog JSON
    delete rawSettings.adminPin;
    delete rawSettings.adminPinHash;
    delete rawSettings.adminPinSalt;
    if (typeof rawSettings.mapsUrl === 'string') {
      rawSettings.mapsUrl = sanitizeExternalUrl(rawSettings.mapsUrl);
    }
    result.settings = rawSettings as Partial<ShopSettings>;
  }

  return result;
}
