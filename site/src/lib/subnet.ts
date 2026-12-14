export interface SubnetInfo {
  address: string
  prefix: number
  netmask: string
  wildcard: string
  network: string
  broadcast: string
  firstHost: string
  lastHost: string
  totalAddresses: number
  usableHosts: number
  binaryMask: string
  ipClass: string
  isPrivate: boolean
}

/** Dotted quad to unsigned 32 bit number. Throws on bad input. */
export function ipToInt(ip: string): number {
  const parts = ip.trim().split('.')
  if (parts.length !== 4 || parts.some((p) => !/^\d{1,3}$/.test(p) || Number(p) > 255)) throw new Error(`"${ip}" is not a valid IPv4 address`)
  return parts.reduce((acc, p) => acc * 256 + Number(p), 0)
}

export function intToIp(n: number): string {
  return [n >>> 24, (n >>> 16) & 255, (n >>> 8) & 255, n & 255].join('.')
}

function maskFromPrefix(prefix: number): number {
  return prefix === 0 ? 0 : (0xffffffff << (32 - prefix)) >>> 0
}

/** Convert a netmask such as 255.255.255.0 to a prefix length. */
export function netmaskToPrefix(mask: string): number {
  const n = ipToInt(mask)
  const bits = n.toString(2).padStart(32, '0')
  if (!/^1*0*$/.test(bits)) throw new Error(`"${mask}" is not a valid netmask`)
  return bits.indexOf('0') === -1 ? 32 : bits.indexOf('0')
}

/** Calculate subnet details from "10.0.0.5/24" or "10.0.0.5 255.255.255.0". */
export function calcSubnet(input: string): SubnetInfo {
  const t = input.trim()
  let address: string
  let prefix: number
  if (t.includes('/')) {
    const [a, p] = t.split('/')
    address = a
    if (!/^\d{1,2}$/.test(p) || Number(p) > 32) throw new Error('The prefix must be a number from 0 to 32')
    prefix = Number(p)
  } else if (/\s/.test(t)) {
    const [a, m] = t.split(/\s+/)
    address = a
    prefix = netmaskToPrefix(m)
  } else {
    address = t
    prefix = 32
  }
  const ip = ipToInt(address)
  const mask = maskFromPrefix(prefix)
  const network = (ip & mask) >>> 0
  const broadcast = (network | (~mask >>> 0)) >>> 0
  const total = 2 ** (32 - prefix)
  const usable = prefix >= 31 ? total : total - 2
  const first = prefix >= 31 ? network : network + 1
  const last = prefix >= 31 ? broadcast : broadcast - 1
  const o = ip >>> 24
  const ipClass = o < 128 ? 'A' : o < 192 ? 'B' : o < 224 ? 'C' : o < 240 ? 'D (multicast)' : 'E (reserved)'
  const b = (ip >>> 16) & 255
  const isPrivate = o === 10 || (o === 172 && b >= 16 && b <= 31) || (o === 192 && b === 168)
  return {
    address: intToIp(ip),
    prefix,
    netmask: intToIp(mask),
    wildcard: intToIp(~mask >>> 0),
    network: intToIp(network),
    broadcast: intToIp(broadcast),
    firstHost: intToIp(first),
    lastHost: intToIp(last),
    totalAddresses: total,
    usableHosts: usable,
    binaryMask: mask.toString(2).padStart(32, '0').replace(/(.{8})(?=.)/g, '$1.'),
    ipClass,
    isPrivate,
  }
}

/** Is an IP inside a CIDR block? */
export function ipInCidr(ip: string, cidr: string): boolean {
  const info = calcSubnet(cidr)
  const n = ipToInt(ip)
  return n >= ipToInt(info.network) && n <= ipToInt(info.broadcast)
}

/** Split a block into smaller blocks of a longer prefix (max 256 results). */
export function splitSubnet(cidr: string, newPrefix: number): string[] {
  const info = calcSubnet(cidr)
  if (newPrefix < info.prefix || newPrefix > 32) throw new Error(`The new prefix must be from ${info.prefix} to 32`)
  const count = 2 ** (newPrefix - info.prefix)
  const size = 2 ** (32 - newPrefix)
  const base = ipToInt(info.network)
  return Array.from({ length: Math.min(count, 256) }, (_, i) => `${intToIp(base + i * size)}/${newPrefix}`)
}
