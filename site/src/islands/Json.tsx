import { Button } from '@chirag127/oriz-shell/ui/button'
import { useMemo, useState } from 'react'
import { byteLength, formatJson, jsonStats, minifyJson, parseJson, repairJson, sortKeys } from '../lib/json'
import { Area, CopyButton, ErrorNote, Row, selectClass } from './common'

const SAMPLE = '{"name":"ORIZ","tags":["dev","json"],"nested":{"b":2,"a":1}}'

export default function Json() {
  const [text, setText] = useState(SAMPLE)
  const [indent, setIndent] = useState<'2' | '4' | 'tab'>('2')
  const [out, setOut] = useState('')
  const [err, setErr] = useState<string | null>(null)
  const parsed = useMemo(() => parseJson(text), [text])
  const stats = parsed.ok ? jsonStats(parsed.value, byteLength(text)) : null
  const ind = indent === 'tab' ? '\t' : Number(indent)

  const run = (kind: 'format' | 'minify' | 'sort' | 'repair') => {
    setErr(null)
    try {
      if (kind === 'repair') {
        const fixed = repairJson(text)
        const p = parseJson(fixed)
        if (!p.ok) throw new Error(p.error ?? 'Could not repair')
        setText(formatJson(p.value, ind))
        setOut('')
        return
      }
      if (!parsed.ok) throw new Error(`${parsed.error}${parsed.line ? ` (line ${parsed.line}, column ${parsed.col})` : ''}`)
      if (kind === 'format') setOut(formatJson(parsed.value, ind))
      else if (kind === 'minify') setOut(minifyJson(parsed.value))
      else setOut(formatJson(sortKeys(parsed.value), ind))
    } catch (e) {
      setErr((e as Error).message)
    }
  }

  return (
    <div className="space-y-4">
      <div className="grid gap-4 lg:grid-cols-2">
        <Area label="JSON input" value={text} onChange={setText} rows={14} />
        <Area label="Result" value={out} readOnly rows={14} />
      </div>
      <Row>
        <Button onClick={() => run('format')}>Format</Button>
        <Button variant="outline" onClick={() => run('minify')}>Minify</Button>
        <Button variant="outline" onClick={() => run('sort')}>Sort keys</Button>
        <Button variant="outline" onClick={() => run('repair')}>Repair input</Button>
        <label className="flex items-center gap-2 text-sm">
          Indent
          <select className={selectClass} value={indent} onChange={(e) => setIndent(e.target.value as '2' | '4' | 'tab')}>
            <option value="2">2 spaces</option>
            <option value="4">4 spaces</option>
            <option value="tab">Tab</option>
          </select>
        </label>
        <CopyButton text={out} />
      </Row>
      {text.trim() && !parsed.ok && <ErrorNote message={`${parsed.error}${parsed.line ? ` at line ${parsed.line}, column ${parsed.col}` : ''}`} />}
      <ErrorNote message={err} />
      {stats && (
        <p className="text-sm text-muted-foreground">
          Valid JSON. {stats.bytes} bytes, {stats.keys} keys, {stats.objects} objects, {stats.arrays} arrays, depth {stats.maxDepth}.
        </p>
      )}
    </div>
  )
}
