import { describe, expect, it } from 'vitest'
import { svgDimensions, svgToBlob } from './export'
import { TEMPLATES } from './templates'

describe('diagram helpers', () => {
  it('has templates with code', () => {
    expect(TEMPLATES.length).toBeGreaterThan(3)
    expect(TEMPLATES.every((t) => t.code.trim().length > 0)).toBe(true)
  })
  it('reads svg size', () => {
    expect(svgDimensions('<svg width="120" height="80"></svg>')).toEqual({ w: 120, h: 80 })
    expect(svgDimensions('<svg viewBox="0 0 300 200"></svg>')).toEqual({ w: 300, h: 200 })
    expect(svgDimensions('<svg></svg>')).toEqual({ w: 800, h: 600 })
  })
  it('makes an svg blob', () => {
    expect(svgToBlob('<svg/>').type).toContain('image/svg+xml')
  })
})
