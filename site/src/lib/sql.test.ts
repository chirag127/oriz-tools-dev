import { describe, expect, it } from 'vitest'
import { formatSql, minifySql } from './sql'

describe('sql', () => {
  it('formats a query', () => {
    const out = formatSql('select id,name from users where id=1 and active=true order by name')
    expect(out).toContain('SELECT')
    expect(out.split('\n').length).toBeGreaterThan(3)
    expect(out).toContain('FROM')
  })
  it('keeps keyword case when asked', () => {
    expect(formatSql('select 1', { upper: false })).toContain('select')
  })
  it('returns an empty string for empty input', () => {
    expect(formatSql('   ')).toBe('')
  })
  it('minifies', () => {
    expect(minifySql('SELECT a,\n  b -- note\nFROM /* x */ t ;')).toBe('SELECT a, b FROM t;')
  })
})
