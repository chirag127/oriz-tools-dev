import { describe, expect, it } from 'vitest'
import { replaceRegex, runRegex, validateFlags } from './regex'

describe('runRegex', () => {
  it('finds matches with groups and names', () => {
    const r = runRegex('(?<y>\\d{4})-(\\d{2})', 'g', 'on 2026-12 and 2027-01')
    expect(r.ok).toBe(true)
    expect(r.matches).toHaveLength(2)
    expect(r.matches[0].named.y).toBe('2026')
    expect(r.matches[1].groups).toEqual(['2027', '01'])
  })
  it('reports a bad pattern', () => {
    expect(runRegex('(', 'g', 'x').ok).toBe(false)
  })
  it('rejects bad flags', () => {
    expect(validateFlags('gg')).toMatch(/Repeated/)
    expect(validateFlags('z')).toMatch(/Unknown/)
    expect(validateFlags('gi')).toBeNull()
  })
  it('does not loop on empty matches', () => {
    expect(runRegex('x*', 'g', 'abc').matches.length).toBe(4)
  })
  it('replaces with groups', () => {
    expect(replaceRegex('(a)(b)', 'g', 'abab', '$2$1')).toBe('baba')
  })
})
