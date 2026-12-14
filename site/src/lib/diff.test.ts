import { describe, expect, it } from 'vitest'
import { diffLines, diffStats, toUnified } from './diff'

describe('diffLines', () => {
  it('finds adds and removes', () => {
    const d = diffLines('a\nb\nc', 'a\nx\nc\nd')
    expect(d.map((l) => `${l.op}:${l.text}`)).toEqual(['equal:a', 'remove:b', 'add:x', 'equal:c', 'add:d'])
    expect(diffStats(d)).toEqual({ added: 2, removed: 1, unchanged: 2 })
  })
  it('handles empty sides', () => {
    expect(diffLines('', 'a')).toHaveLength(1)
    expect(diffLines('a', '')[0].op).toBe('remove')
    expect(diffLines('', '')).toEqual([])
  })
  it('can ignore whitespace and case', () => {
    expect(diffStats(diffLines('Hello  World', 'hello world', { ignoreWhitespace: true, ignoreCase: true })).unchanged).toBe(1)
    expect(diffStats(diffLines('Hello', 'hello')).unchanged).toBe(0)
  })
  it('makes a unified diff', () => {
    const u = toUnified(diffLines('a\nb\nc', 'a\nB\nc'), 1)
    expect(u).toContain('--- a')
    expect(u).toContain('-b')
    expect(u).toContain('+B')
    expect(toUnified(diffLines('same', 'same'))).toBe('')
  })
})
