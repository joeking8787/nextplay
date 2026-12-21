// Parent PIN: a convenience lock, not security. Stored as sha256(salt + pin).
const SALT = 'nextplay-pin-v1:';

export async function hashPin(pin: string): Promise<string> {
  const bytes = new TextEncoder().encode(SALT + pin);
  const digest = await crypto.subtle.digest('SHA-256', bytes);
  return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

export const isPin = (pin: string): boolean => /^\d{4}$/.test(pin);
