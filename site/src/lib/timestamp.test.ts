import { describe, expect, it } from 'vitest'
import { detectUnit, formatTime, fromTimestamp, parseTimeInput, relativeTime } from './timestamp'

describe('timestamp', () => {
  it('detects the unit', () => {
    expect(detectUnit(1700000000)).toBe('s')
    expect(detectUnit(1700000000000)).toBe('ms')
    expect(detectUnit(1700000000000000)).toBe('us')
    expect(detectUnit(1700000000000000000)).toBe('ns')
  })
  it('converts seconds and milliseconds to the same date', () => {
    expect(fromTimestamp(1700000000).toISOString()).toBe('2023-11-14T22:13:20.000Z')
    expect(fromTimestamp(1700000000000).toISOString()).toBe('2023-11-14T22:13:20.000Z')
  })
  it('parses date strings and rejects junk', () => {
    expect(parseTimeInput('2023-11-14T22:13:20Z').getTime()).toBe(1700000000000)
    expect(() => parseTimeInput('not a date')).toThrow()
    expect(() => parseTimeInput('')).toThrow()
  })
  it('formats', () => {
    const f = formatTime(new Date(1700000000000), new Date(1700000000000 + 3 * 3600 * 1000))
    expect(f.seconds).toBe(1700000000)
    expect(f.iso).toBe('2023-11-14T22:13:20.000Z')
    expect(f.relative).toBe('3 hours ago')
    expect(relativeTime(new Date(1000 * 86400 * 2), new Date(0))).toBe('in 2 days')
  })
})
