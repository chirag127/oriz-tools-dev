import { describe, expect, it } from 'vitest'
import { buildCron, describeCron, nextRuns, parseCron } from './cron'

describe('cron', () => {
  it('parses lists, ranges and steps', () => {
    const f = parseCron('*/15 9-17 * 1,6 mon-fri')
    expect(f.minute).toEqual([0, 15, 30, 45])
    expect(f.hour).toEqual([9, 10, 11, 12, 13, 14, 15, 16, 17])
    expect(f.month).toEqual([1, 6])
    expect(f.dow).toEqual([1, 2, 3, 4, 5])
  })
  it('treats 7 as Sunday and supports aliases', () => {
    expect(parseCron('0 0 * * 7').dow).toEqual([0])
    expect(parseCron('@daily').hour).toEqual([0])
  })
  it('rejects bad input', () => {
    expect(() => parseCron('* * * *')).toThrow(/5 fields/)
    expect(() => parseCron('61 * * * *')).toThrow(/between/)
    expect(() => parseCron('*/0 * * * *')).toThrow(/step/)
    expect(() => parseCron('a * * * *')).toThrow()
  })
  it('finds the next runs', () => {
    const from = new Date(2026, 0, 1, 10, 0, 0)
    const runs = nextRuns('30 10 * * *', 3, from)
    expect(runs.map((d) => [d.getDate(), d.getHours(), d.getMinutes()])).toEqual([
      [1, 10, 30],
      [2, 10, 30],
      [3, 10, 30],
    ])
  })
  it('respects the day of week', () => {
    const from = new Date(2026, 0, 1, 0, 0, 0) // a Thursday
    const runs = nextRuns('0 9 * * mon', 2, from)
    expect(runs.every((d) => d.getDay() === 1 && d.getHours() === 9)).toBe(true)
    expect(runs).toHaveLength(2)
  })
  it('describes in English', () => {
    expect(describeCron('* * * * *')).toBe('Every minute')
    expect(describeCron('0 9 * * 1')).toBe('At 09:00, on Monday')
    expect(describeCron('0 * * * *')).toBe('Every hour, on the hour')
  })
  it('builds', () => {
    expect(buildCron({ minute: '0', hour: '', dom: '*', month: '*', dow: '1' })).toBe('0 * * * 1')
  })
})
