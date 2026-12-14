import { describe, expect, it } from 'vitest'
import { decodeJwt, jwtStatus, signHmac, verifyHmac } from './jwt'

const b64 = (o: unknown) => btoa(JSON.stringify(o)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')

describe('jwt', () => {
  it('decodes a token', () => {
    const t = `${b64({ alg: 'HS256', typ: 'JWT' })}.${b64({ sub: '1', exp: 2000000000 })}.sig`
    const d = decodeJwt(t)
    expect(d.header.alg).toBe('HS256')
    expect(d.payload.sub).toBe('1')
    expect(d.expiresAt?.getTime()).toBe(2000000000 * 1000)
  })
  it('rejects a token with the wrong shape', () => {
    expect(() => decodeJwt('a.b')).toThrow(/three parts/)
    expect(() => decodeJwt('a.b.c')).toThrow(/Base64URL/)
  })
  it('reports status', () => {
    const t = `${b64({ alg: 'none' })}.${b64({ exp: 100 })}.x`
    expect(jwtStatus(decodeJwt(t), new Date(200000))).toBe('expired')
    expect(jwtStatus(decodeJwt(t), new Date(50000))).toBe('valid')
  })
  it('signs and verifies HS256', async () => {
    const h = b64({ alg: 'HS256', typ: 'JWT' })
    const p = b64({ sub: 'x' })
    const sig = await signHmac(`${h}.${p}`, 'secret')
    expect(await verifyHmac(`${h}.${p}.${sig}`, 'secret')).toBe(true)
    expect(await verifyHmac(`${h}.${p}.${sig}`, 'wrong')).toBe(false)
  })
  it('matches an independent HMAC from node crypto', async () => {
    const { createHmac } = await import('node:crypto')
    const h = b64({ alg: 'HS256', typ: 'JWT' })
    const p = b64({ sub: 'abc', iat: 1516239022 })
    const expected = createHmac('sha256', 'your-256-bit-secret').update(`${h}.${p}`).digest('base64url')
    expect(await signHmac(`${h}.${p}`, 'your-256-bit-secret')).toBe(expected)
    expect(await verifyHmac(`${h}.${p}.${expected}`, 'your-256-bit-secret')).toBe(true)
  })
})
