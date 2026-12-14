import { useMemo, useState } from 'react'
import { diffLines, diffStats, toUnified } from '../lib/diff'
import { Area, CopyButton, Row } from './common'

export default function Diff() {
  const [left, setLeft] = useState('line one\nline two\nline three')
  const [right, setRight] = useState('line one\nline 2\nline three\nline four')
  const [ws, setWs] = useState(false)
  const [cs, setCs] = useState(false)
  const lines = useMemo(() => diffLines(left, right, { ignoreWhitespace: ws, ignoreCase: cs }), [left, right, ws, cs])
  const stats = diffStats(lines)
  const unified = useMemo(() => toUnified(lines), [lines])
  return (
    <div className="space-y-4">
      <div className="grid gap-4 lg:grid-cols-2">
        <Area label="Original" value={left} onChange={setLeft} rows={10} />
        <Area label="Changed" value={right} onChange={setRight} rows={10} />
      </div>
      <Row>
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={ws} onChange={(e) => setWs(e.target.checked)} /> Ignore whitespace</label>
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={cs} onChange={(e) => setCs(e.target.checked)} /> Ignore case</label>
        <CopyButton text={unified} label="Copy unified diff" />
      </Row>
      <p className="text-sm text-muted-foreground" role="status">{stats.added} added, {stats.removed} removed, {stats.unchanged} unchanged.</p>
      <div className="max-h-96 overflow-auto rounded-md border font-mono text-sm" aria-label="Diff result">
        {lines.map((l, i) => (
          <div key={i} className={`flex gap-2 px-2 ${l.op === 'add' ? 'bg-green-500/15' : l.op === 'remove' ? 'bg-red-500/15' : ''}`}>
            <span className="w-4 shrink-0 select-none text-muted-foreground">{l.op === 'add' ? '+' : l.op === 'remove' ? '-' : ' '}</span>
            <span className="whitespace-pre-wrap break-all">{l.text || ' '}</span>
          </div>
        ))}
      </div>
    </div>
  )
}
