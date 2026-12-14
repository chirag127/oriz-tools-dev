import { describe, expect, it } from 'vitest'
import { calcSubnet, intToIp, ipInCidr, ipToInt, netmaskToPrefix, splitSubnet } from './subnet'

describe('subnet', () => {
  it('calculates a /24', () => {
    const s = calcSubnet('192.168.1.77/24')
    expect(s.network).toBe('192.168.1.0')
    expect(s.broadcast).toBe('192.168.1.255')
    expect(s.firstHost).toBe('192.168.1.1')
    expect(s.lastHost).toBe('192.168.1.254')
    expect(s.usableHosts).toBe(254)
    expect(s.netmask).toBe('255.255.255.0')
    expect(s.wildcard).toBe('0.0.0.255')
    expect(s.isPrivate).toBe(true)
    expect(s.ipClass).toBe('C')
  })
  it('handles /0, /31 and /32', () => {
    expect(calcSubnet('10.0.0.1/0').totalAddresses).toBe(2 ** 32)
    expect(calcSubnet('10.0.0.0/31').usableHosts).toBe(2)
    expect(calcSubnet('10.0.0.9/32').firstHost).toBe('10.0.0.9')
  })
  it('accepts a netmask', () => {
    expect(calcSubnet('172.16.5.4 255.255.0.0').prefix).toBe(16)
    expect(netmaskToPrefix('255.255.254.0')).toBe(23)
    expect(() => netmaskToPrefix('255.0.255.0')).toThrow()
  })
  it('validates', () => {
    expect(() => ipToInt('300.1.1.1')).toThrow()
    expect(() => calcSubnet('1.2.3.4/33')).toThrow()
    expect(intToIp(ipToInt('8.8.4.4'))).toBe('8.8.4.4')
  })
  it('checks membership and splits', () => {
    expect(ipInCidr('10.1.2.3', '10.1.0.0/16')).toBe(true)
    expect(ipInCidr('10.2.2.3', '10.1.0.0/16')).toBe(false)
    expect(splitSubnet('192.168.0.0/24', 26)).toEqual(['192.168.0.0/26', '192.168.0.64/26', '192.168.0.128/26', '192.168.0.192/26'])
  })
})
