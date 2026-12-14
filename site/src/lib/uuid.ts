export type UuidVersion = 'v4' | 'v7' | 'nil' | 'max'

const hex = (bytes: Uint8Array): string => [...bytes].map((b) => b.toString(16).padStart(2, '0')).join('')

function format(bytes: Uint8Array): string {
  const h = hex(bytes)
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20)}`
}

/** Random UUID (version 4) from the browser crypto source. */
export function uuidV4(): string {
  const b = crypto.getRandomValues(new Uint8Array(16))
  b[6] = (b[6] & 0x0f) | 0x40
  b[8] = (b[8] & 0x3f) | 0x80
  return format(b)
}

/** Time ordered UUID (version 7, RFC 9562): 48 bit unix ms then random bits. */
export function uuidV7(nowMs = Date.now()): string {
  const b = crypto.getRandomValues(new Uint8Array(16))
  let t = BigInt(nowMs)
  for (let i = 5; i >= 0; i--) {
    b[i] = Number(t & 0xffn)
    t >>= 8n
  }
  b[6] = (b[6] & 0x0f) | 0x70
  b[8] = (b[8] & 0x3f) | 0x80
  return format(b)
}

export function generateUuids(count: number, version: UuidVersion = 'v4'): string[] {
  const n = Math.max(1, Math.min(1000, Math.floor(count) || 1))
  if (version === 'nil') return Array<string>(n).fill('00000000-0000-0000-0000-000000000000')
  if (version === 'max') return Array<string>(n).fill('ffffffff-ffff-ffff-ffff-ffffffffffff')
  const gen = version === 'v7' ? () => uuidV7() : uuidV4
  return Array.from({ length: n }, gen)
}

export interface UuidInfo {
  valid: boolean
  version?: number
  variant?: string
  timestamp?: Date
}

/** Check a UUID string and read its version, variant and (for v7) its time. */
export function inspectUuid(input: string): UuidInfo {
  const s = input.trim().toLowerCase().replace(/^urn:uuid:/, '').replace(/[{}]/g, '')
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/.test(s)) return { valid: false }
  const version = Number.parseInt(s[14], 16)
  const v = Number.parseInt(s[19], 16)
  const variant = v < 8 ? 'NCS' : v < 12 ? 'RFC 9562' : v < 14 ? 'Microsoft' : 'Reserved'
  const info: UuidInfo = { valid: true, version, variant }
  if (version === 7) info.timestamp = new Date(Number.parseInt(s.replace(/-/g, '').slice(0, 12), 16))
  return info
}
