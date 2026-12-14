import { describe, expect, it } from 'vitest'
import { generateUuids, inspectUuid, uuidV4, uuidV7 } from './uuid'

describe('uuid', () => {
  it('makes a valid v4', () => {
    const u = uuidV4()
    expect(u).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/)
    expect(inspectUuid(u).version).toBe(4)
  })
  it('makes a v7 that holds the time and sorts', () => {
    const a = uuidV7(1700000000000)
    const b = uuidV7(1700000001000)
    expect(a < b).toBe(true)
    expect(inspectUuid(a).version).toBe(7)
    expect(inspectUuid(a).timestamp?.getTime()).toBe(1700000000000)
  })
  it('generates counts and special values', () => {
    expect(generateUuids(5)).toHaveLength(5)
    expect(new Set(generateUuids(50)).size).toBe(50)
    expect(generateUuids(1, 'nil')[0]).toBe('00000000-0000-0000-0000-000000000000')
    expect(generateUuids(5000)).toHaveLength(1000)
  })
  it('rejects junk', () => {
    expect(inspectUuid('nope').valid).toBe(false)
    expect(inspectUuid('{550E8400-E29B-41D4-A716-446655440000}').valid).toBe(true)
  })
})
