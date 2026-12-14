export interface RegexMatch {
  index: number
  text: string
  groups: string[]
  named: Record<string, string>
}

export interface RegexResult {
  ok: boolean
  error?: string
  matches: RegexMatch[]
  truncated: boolean
}

const VALID_FLAGS = 'dgimsuvy'

/** Check a flag string: only known flags, no repeats. */
export function validateFlags(flags: string): string | null {
  const seen = new Set<string>()
  for (const f of flags) {
    if (!VALID_FLAGS.includes(f)) return `Unknown flag "${f}"`
    if (seen.has(f)) return `Repeated flag "${f}"`
    seen.add(f)
  }
  return null
}

/** Run a regex over text and list every match with groups. Empty matches never loop forever. */
export function runRegex(pattern: string, flags: string, text: string, limit = 1000): RegexResult {
  if (!pattern) return { ok: true, matches: [], truncated: false }
  const flagError = validateFlags(flags)
  if (flagError) return { ok: false, error: flagError, matches: [], truncated: false }
  let re: RegExp
  try {
    re = new RegExp(pattern, flags.includes('g') ? flags : `${flags}g`)
  } catch (e) {
    return { ok: false, error: (e as Error).message, matches: [], truncated: false }
  }
  const matches: RegexMatch[] = []
  let truncated = false
  for (const m of text.matchAll(re)) {
    if (matches.length >= limit) {
      truncated = true
      break
    }
    matches.push({
      index: m.index ?? 0,
      text: m[0],
      groups: m.slice(1).map((g) => g ?? ''),
      named: { ...(m.groups ?? {}) },
    })
  }
  if (!flags.includes('g') && matches.length > 1) matches.length = 1
  return { ok: true, matches, truncated }
}

/** Replace using the same regex, with $1 and $<name> support from String.replace. */
export function replaceRegex(pattern: string, flags: string, text: string, replacement: string): string {
  const re = new RegExp(pattern, flags)
  return text.replace(re, replacement)
}
