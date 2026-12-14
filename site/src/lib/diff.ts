export type DiffOp = 'equal' | 'add' | 'remove'

export interface DiffLine {
  op: DiffOp
  text: string
  leftNo?: number
  rightNo?: number
}

export interface DiffOptions {
  ignoreWhitespace?: boolean
  ignoreCase?: boolean
}

export interface DiffStats {
  added: number
  removed: number
  unchanged: number
}

const norm = (s: string, o: DiffOptions): string => {
  let t = s
  if (o.ignoreWhitespace) t = t.replace(/\s+/g, ' ').trim()
  if (o.ignoreCase) t = t.toLowerCase()
  return t
}

/** Line based diff using the longest common subsequence. */
export function diffLines(left: string, right: string, opts: DiffOptions = {}): DiffLine[] {
  const a = left === '' ? [] : left.replace(/\r\n/g, '\n').split('\n')
  const b = right === '' ? [] : right.replace(/\r\n/g, '\n').split('\n')
  const na = a.map((l) => norm(l, opts))
  const nb = b.map((l) => norm(l, opts))
  const n = a.length
  const m = b.length
  const w = m + 1
  const table = new Uint32Array((n + 1) * w)
  for (let i = n - 1; i >= 0; i--) {
    for (let j = m - 1; j >= 0; j--) {
      table[i * w + j] = na[i] === nb[j] ? table[(i + 1) * w + j + 1] + 1 : Math.max(table[(i + 1) * w + j], table[i * w + j + 1])
    }
  }
  const out: DiffLine[] = []
  let i = 0
  let j = 0
  while (i < n && j < m) {
    if (na[i] === nb[j]) {
      out.push({ op: 'equal', text: b[j], leftNo: i + 1, rightNo: j + 1 })
      i++
      j++
    } else if (table[(i + 1) * w + j] >= table[i * w + j + 1]) {
      out.push({ op: 'remove', text: a[i], leftNo: i + 1 })
      i++
    } else {
      out.push({ op: 'add', text: b[j], rightNo: j + 1 })
      j++
    }
  }
  while (i < n) {
    out.push({ op: 'remove', text: a[i], leftNo: i + 1 })
    i++
  }
  while (j < m) {
    out.push({ op: 'add', text: b[j], rightNo: j + 1 })
    j++
  }
  return out
}

export function diffStats(lines: DiffLine[]): DiffStats {
  const s: DiffStats = { added: 0, removed: 0, unchanged: 0 }
  for (const l of lines) {
    if (l.op === 'add') s.added++
    else if (l.op === 'remove') s.removed++
    else s.unchanged++
  }
  return s
}

/** Unified diff text (with 3 lines of context). */
export function toUnified(lines: DiffLine[], context = 3, leftName = 'a', rightName = 'b'): string {
  const keep = new Array<boolean>(lines.length).fill(false)
  lines.forEach((l, idx) => {
    if (l.op !== 'equal') for (let k = Math.max(0, idx - context); k <= Math.min(lines.length - 1, idx + context); k++) keep[k] = true
  })
  const out: string[] = []
  let idx = 0
  while (idx < lines.length) {
    if (!keep[idx]) {
      idx++
      continue
    }
    let end = idx
    while (end < lines.length && keep[end]) end++
    const hunk = lines.slice(idx, end)
    const leftStart = hunk.find((l) => l.leftNo)?.leftNo ?? 0
    const rightStart = hunk.find((l) => l.rightNo)?.rightNo ?? 0
    const leftCount = hunk.filter((l) => l.op !== 'add').length
    const rightCount = hunk.filter((l) => l.op !== 'remove').length
    out.push(`@@ -${leftStart},${leftCount} +${rightStart},${rightCount} @@`)
    for (const l of hunk) out.push(`${l.op === 'add' ? '+' : l.op === 'remove' ? '-' : ' '}${l.text}`)
    idx = end
  }
  if (out.length === 0) return ''
  return [`--- ${leftName}`, `+++ ${rightName}`, ...out].join('\n')
}
