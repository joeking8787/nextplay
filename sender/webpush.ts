// One encrypted push message (RFC 8291, aes128gcm) signed with our own key (VAPID, RFC 8292).
// WebCrypto only, so it runs on Cloudflare Workers and in the unit tests.
type Bytes = Uint8Array<ArrayBuffer>;

export interface Subscription {
  endpoint: string;
  keys: { p256dh: string; auth: string };
}
export interface VapidKeys {
  privateKey: JsonWebKey;
  /** Uncompressed P-256 point, base64url. */
  publicKey: string;
}

const text = (s: string): Bytes => new TextEncoder().encode(s) as Bytes;

export function toBase64Url(bytes: Uint8Array): string {
  return btoa(String.fromCharCode(...bytes))
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '');
}
export function fromBase64Url(s: string): Bytes {
  return Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0));
}
function concat(...parts: Uint8Array[]): Bytes {
  const out = new Uint8Array(parts.reduce((n, p) => n + p.length, 0));
  let at = 0;
  for (const p of parts) {
    out.set(p, at);
    at += p.length;
  }
  return out;
}

export async function createVapidKeys(): Promise<VapidKeys> {
  const pair = (await crypto.subtle.generateKey({ name: 'ECDSA', namedCurve: 'P-256' }, true, [
    'sign',
    'verify',
  ])) as CryptoKeyPair;
  const raw = (await crypto.subtle.exportKey('raw', pair.publicKey)) as ArrayBuffer;
  return {
    privateKey: (await crypto.subtle.exportKey('jwk', pair.privateKey)) as JsonWebKey,
    publicKey: toBase64Url(new Uint8Array(raw)),
  };
}

async function hkdf(salt: Bytes, secret: Bytes, info: Bytes, length: number): Promise<Bytes> {
  const key = await crypto.subtle.importKey('raw', secret, 'HKDF', false, ['deriveBits']);
  const bits = await crypto.subtle.deriveBits(
    { name: 'HKDF', hash: 'SHA-256', salt, info },
    key,
    length * 8,
  );
  return new Uint8Array(bits);
}

/** `ours` and `salt` are fresh for every message; only the test passes its own. */
export async function encrypt(
  message: string,
  keys: Subscription['keys'],
  ours?: CryptoKeyPair,
  salt: Bytes = crypto.getRandomValues(new Uint8Array(16)),
): Promise<Bytes> {
  const curve = { name: 'ECDH', namedCurve: 'P-256' };
  const pair =
    ours ?? ((await crypto.subtle.generateKey(curve, true, ['deriveBits'])) as CryptoKeyPair);
  const ourPublic = new Uint8Array(
    (await crypto.subtle.exportKey('raw', pair.publicKey)) as ArrayBuffer,
  );
  const theirPublic = fromBase64Url(keys.p256dh);
  const theirKey = await crypto.subtle.importKey('raw', theirPublic, curve, false, []);
  const shared = new Uint8Array(
    await crypto.subtle.deriveBits({ name: 'ECDH', public: theirKey }, pair.privateKey, 256),
  );
  const secret = await hkdf(
    fromBase64Url(keys.auth),
    shared,
    concat(text('WebPush: info\0'), theirPublic, ourPublic),
    32,
  );
  const contentKey = await hkdf(salt, secret, text('Content-Encoding: aes128gcm\0'), 16);
  const nonce = await hkdf(salt, secret, text('Content-Encoding: nonce\0'), 12);
  const aes = await crypto.subtle.importKey('raw', contentKey, 'AES-GCM', false, ['encrypt']);
  const body = await crypto.subtle.encrypt(
    { name: 'AES-GCM', iv: nonce },
    aes,
    concat(text(message), Uint8Array.of(2)), // 2 marks the last record
  );
  // Header: salt, record size 4096, our public key.
  return concat(
    salt,
    Uint8Array.of(0, 0, 16, 0, ourPublic.length),
    ourPublic,
    new Uint8Array(body),
  );
}

export async function vapidHeader(
  endpoint: string,
  keys: VapidKeys,
  contact: string,
  now: number,
): Promise<string> {
  const part = (o: object) => toBase64Url(text(JSON.stringify(o)));
  const claims = {
    aud: new URL(endpoint).origin,
    exp: Math.floor(now / 1000) + 12 * 3600,
    sub: contact,
  };
  const unsigned = `${part({ typ: 'JWT', alg: 'ES256' })}.${part(claims)}`;
  const key = await crypto.subtle.importKey(
    'jwk',
    keys.privateKey,
    { name: 'ECDSA', namedCurve: 'P-256' },
    false,
    ['sign'],
  );
  const signature = await crypto.subtle.sign(
    { name: 'ECDSA', hash: 'SHA-256' },
    key,
    text(unsigned),
  );
  return `vapid t=${unsigned}.${toBase64Url(new Uint8Array(signature))}, k=${keys.publicKey}`;
}
