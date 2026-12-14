import { describe, expect, it } from 'vitest'
import { buildQuery, decodeUrl, encodeUrl, parseQuery } from './urlcode'

describe('urlcode', () => {
  it('encodes a component and a full url', () => {
    expect(encodeUrl('a b&c=d')).toBe('a%20b%26c%3Dd')
    expect(encodeUrl('https://x.com/a b?q=1', 'full')).toBe('https://x.com/a%20b?q=1')
  })
  it('decodes, with plus as space when asked', () => {
    expect(decodeUrl('a%20b')).toBe('a b')
    expect(decodeUrl('a+b', 'component', true)).toBe('a b')
    expect(decodeUrl('a+b')).toBe('a+b')
  })
  it('throws on bad escapes', () => {
    expect(() => decodeUrl('%E0%A4%A')).toThrow(/Invalid/)
  })
  it('parses and builds a query string', () => {
    expect(parseQuery('https://x.com/p?a=1&b=two%20words#h')).toEqual([
      { key: 'a', value: '1' },
      { key: 'b', value: 'two words' },
    ])
    expect(buildQuery([{ key: 'a b', value: 'c&d' }, { key: '', value: 'skip' }])).toBe('a%20b=c%26d')
  })
})
