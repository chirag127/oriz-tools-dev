export interface Base64Options {
  urlSafe?: boolean
  padding?: boolean
}

/** Encode bytes to Base64. */
export function bytesToBase64(bytes: Uint8Array, opts: Base64Options = {}): string {
  let bin = ''
  const chunk = 0x8000
  for (let i = 0; i < bytes.length; i += chunk) bin += String.fromCharCode(...bytes.subarray(i, i + chunk))
  let out = btoa(bin)
  if (opts.urlSafe) out = out.replace(/\+/g, '-').replace(/\//g, '_')
  if (opts.padding === false) out = out.replace(/=+$/, '')
  return out
}

/** Decode Base64 or Base64URL (padding optional, whitespace ignored) to bytes. */
export function base64ToBytes(input: string): Uint8Array {
  const clean = input.replace(/\s+/g, '').replace(/-/g, '+').replace(/_/g, '/').replace(/=+$/, '')
  if (/[^A-Za-z0-9+/]/.test(clean) || clean.length % 4 === 1) throw new Error('Not valid Base64')
  const padded = clean + '='.repeat((4 - (clean.length % 4)) % 4)
  const bin = atob(padded)
  return Uint8Array.from(bin, (c) => c.charCodeAt(0))
}

/** Encode UTF-8 text to Base64. */
export function encodeText(text: string, opts: Base64Options = {}): string {
  return bytesToBase64(new TextEncoder().encode(text), opts)
}

/** Decode Base64 to UTF-8 text. Throws when the bytes are not valid UTF-8. */
export function decodeText(b64: string): string {
  return new TextDecoder('utf-8', { fatal: true }).decode(base64ToBytes(b64))
}

/** Build a data URL from bytes and a MIME type. */
export function toDataUrl(bytes: Uint8Array, mime: string): string {
  return `data:${mime || 'application/octet-stream'};base64,${bytesToBase64(bytes)}`
}
