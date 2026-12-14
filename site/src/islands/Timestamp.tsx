import { Button } from '@chirag127/oriz-shell/ui/button'
import { useEffect, useMemo, useState } from 'react'
import { formatTime, parseTimeInput } from '../lib/timestamp'
import { CopyButton, ErrorNote, Field, Row, inputClass } from './common'

export default function Timestamp() {
  const [input, setInput] = useState('')
  useEffect(() => setInput(String(Math.floor(Date.now() / 1000))), [])
  const res = useMemo(() => {
    if (!input) return { f: null, err: null as string | null }
    try {
      return { f: formatTime(parseTimeInput(input)), err: null as string | null }
    } catch (e) {
      return { f: null, err: (e as Error).message }
    }
  }, [input])
  const rows = res.f ? ([['Seconds', String(res.f.seconds)], ['Milliseconds', String(res.f.milliseconds)], ['ISO 8601', res.f.iso], ['UTC', res.f.utc], ['Local', res.f.local], ['Relative', res.f.relative]] as [string, string][]) : []
  return (
    <div className="space-y-4">
      <Field label="Unix timestamp or date">
        <input className={inputClass} value={input} onChange={(e) => setInput(e.target.value)} spellCheck={false} />
      </Field>
      <Row><Button variant="outline" onClick={() => setInput(String(Math.floor(Date.now() / 1000)))}>Now</Button></Row>
      <ErrorNote message={res.err} />
      <dl className="space-y-1 text-sm">
        {rows.map(([k, v]) => (
          <div key={k} className="flex flex-wrap items-center justify-between gap-2 border-b py-1">
            <dt className="text-muted-foreground">{k}</dt>
            <dd className="flex items-center gap-2 font-mono">{v}<CopyButton text={v} /></dd>
          </div>
        ))}
      </dl>
    </div>
  )
}
