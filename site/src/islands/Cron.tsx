import { Button } from '@chirag127/oriz-shell/ui/button'
import { useEffect, useMemo, useState } from 'react'
import { describeCron, nextRuns } from '../lib/cron'
import { CopyButton, ErrorNote, Field, Row, inputClass } from './common'

const PRESETS: [string, string][] = [
  ['Every minute', '* * * * *'],
  ['Every 15 minutes', '*/15 * * * *'],
  ['Every hour', '0 * * * *'],
  ['Daily at 09:00', '0 9 * * *'],
  ['Weekdays at 09:00', '0 9 * * 1-5'],
  ['Monthly on the 1st', '0 0 1 * *'],
]

export default function Cron() {
  const [expr, setExpr] = useState('*/15 9-17 * * mon-fri')
  const [mounted, setMounted] = useState(false)
  useEffect(() => setMounted(true), [])
  const res = useMemo(() => {
    try {
      return { text: describeCron(expr), runs: mounted ? nextRuns(expr, 5) : [], err: null as string | null }
    } catch (e) {
      return { text: '', runs: [] as Date[], err: (e as Error).message }
    }
  }, [expr, mounted])
  return (
    <div className="space-y-4">
      <Field label="Cron expression (minute hour day-of-month month day-of-week)">
        <input className={inputClass} value={expr} onChange={(e) => setExpr(e.target.value)} spellCheck={false} />
      </Field>
      <Row>
        {PRESETS.map(([l, v]) => <Button key={v} size="sm" variant="outline" onClick={() => setExpr(v)}>{l}</Button>)}
        <CopyButton text={expr} />
      </Row>
      <ErrorNote message={res.err} />
      {!res.err && (
        <>
          <p className="text-lg font-medium" role="status">{res.text}</p>
          <div>
            <h3 className="mb-1 text-sm font-medium text-muted-foreground">Next runs (your local time)</h3>
            <ul className="space-y-1 font-mono text-sm">{res.runs.map((d) => <li key={d.getTime()}>{d.toLocaleString()}</li>)}</ul>
            {mounted && res.runs.length === 0 && <p className="text-sm text-muted-foreground">No run in the next five years.</p>}
          </div>
        </>
      )}
    </div>
  )
}
