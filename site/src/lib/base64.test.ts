import { describe, expect, it } from 'vitest'
import { base64ToBytes, bytesToBase64, decodeText, encodeText, toDataUrl } from './base64'

describe('base64', () => {
  it('encodes text', () => {
    expect(encodeText('hello')).toBe('aGVsbG8=')
    expect(encodeText('hello', { padding: false })).toBe('aGVsbG8')
  })
  it('handles unicode', () => {
    expect(decodeText(encodeText('héllo ₹ 😀'))).toBe('héllo ₹ 😀')
  })
  it('uses the url safe alphabet', () => {
    const bytes = new Uint8Array([0xfb, 0xff, 0xfe])
    expect(bytesToBase64(bytes)).toBe('+//+')
    expect(bytesToBase64(bytes, { urlSafe: true })).toBe('-__-')
    expect(Array.from(base64ToBytes('-__-'))).toEqual([0xfb, 0xff, 0xfe])
  })
  it('accepts missing padding and whitespace', () => {
    expect(decodeText('aGVs\nbG8')).toBe('hello')
  })
  it('rejects bad input', () => {
    expect(() => base64ToBytes('a$b')).toThrow(/Not valid/)
    expect(() => decodeText('/w==')).toThrow()
  })
  it('builds a data url', () => {
    expect(toDataUrl(new TextEncoder().encode('hi'), 'text/plain')).toBe('data:text/plain;base64,aGk=')
  })
})
