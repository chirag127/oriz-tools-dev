export interface DecodedJwt {
  header: Record<string, unknown>
  payload: Record<string, unknown>
  signature: string
  expiresAt?: Date
  issuedAt?: Date
  notBefore?: Date
}

function b64urlToBytes(s: string): Uint8Array {
  const pad = s.length % 4 === 0 ? '' : '='.repeat(4 - (s.length % 4))
  const bin = atob(s.replace(/-/g, '+').replace(/_/g, '/') + pad)
  return Uint8Array.from(bin, (c) => c.charCodeAt(0))
}

function bytesToB64url(bytes: Uint8Array): string {
  let bin = ''
  for (const b of bytes) bin += String.fromCharCode(b)
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
}

function parsePart(part: string, label: string): Record<string, unknown> {
  let value: unknown
  try {
    value = JSON.parse(new TextDecoder().decode(b64urlToBytes(part)))
  } catch {
    throw new Error(`The ${label} is not valid Base64URL JSON`)
  }
  if (!value || typeof value !== 'object' || Array.isArray(value)) throw new Error(`The ${label} must be a JSON object`)
  return value as Record<string, unknown>
}

const toDate = (v: unknown): Date | undefined => (typeof v === 'number' && Number.isFinite(v) ? new Date(v * 1000) : undefined)

/** Decode a JWT without checking its signature. */
export function decodeJwt(token: string): DecodedJwt {
  const parts = token.trim().replace(/^Bearer\s+/i, '').split('.')
  if (parts.length !== 3) throw new Error('A JWT has three parts separated by dots')
  const header = parsePart(parts[0], 'header')
  const payload = parsePart(parts[1], 'payload')
  return {
    header,
    payload,
    signature: parts[2],
    expiresAt: toDate(payload.exp),
    issuedAt: toDate(payload.iat),
    notBefore: toDate(payload.nbf),
  }
}

export type JwtStatus = 'expired' | 'not-yet-valid' | 'valid' | 'no-expiry'

/** Time based status of a decoded token. */
export function jwtStatus(d: DecodedJwt, now = new Date()): JwtStatus {
  if (d.notBefore && now < d.notBefore) return 'not-yet-valid'
  if (!d.expiresAt) return 'no-expiry'
  return now >= d.expiresAt ? 'expired' : 'valid'
}

const HASH: Record<string, string> = { HS256: 'SHA-256', HS384: 'SHA-384', HS512: 'SHA-512' }

async function hmacKey(secret: string, alg: string, usage: 'sign' | 'verify'): Promise<CryptoKey> {
  return crypto.subtle.importKey('raw', new TextEncoder().encode(secret), { name: 'HMAC', hash: HASH[alg] }, false, [usage])
}

/** Sign header.payload with HMAC (HS256, HS384, HS512). */
export async function signHmac(signingInput: string, secret: string, alg = 'HS256'): Promise<string> {
  if (!HASH[alg]) throw new Error(`Algorithm ${alg} is not supported for signing`)
  const key = await hmacKey(secret, alg, 'sign')
  return bytesToB64url(new Uint8Array(await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(signingInput))))
}

/** Verify an HS256, HS384 or HS512 token against a secret. */
export async function verifyHmac(token: string, secret: string): Promise<boolean> {
  const d = decodeJwt(token)
  const alg = String(d.header.alg)
  if (!HASH[alg]) throw new Error(`Algorithm ${alg} cannot be checked here. Only HS256, HS384 and HS512.`)
  const [h, p] = token.trim().replace(/^Bearer\s+/i, '').split('.')
  const key = await hmacKey(secret, alg, 'verify')
  return crypto.subtle.verify('HMAC', key, b64urlToBytes(d.signature), new TextEncoder().encode(`${h}.${p}`))
}
