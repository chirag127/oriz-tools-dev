import { Button } from '@chirag127/oriz-shell/ui/button'
import { useState } from 'react'
import type { SqlLanguage } from 'sql-formatter'
import { DIALECTS, formatSql, minifySql } from '../lib/sql'
import { Area, CopyButton, ErrorNote, Row, selectClass } from './common'

export default function Sql() {
  const [sql, setSql] = useState('select u.id,u.name,count(o.id) as orders from users u left join orders o on o.user_id=u.id where u.active=true group by u.id,u.name order by orders desc limit 10;')
  const [dialect, setDialect] = useState<SqlLanguage>('sql')
  const [upper, setUpper] = useState(true)
  const [indent, setIndent] = useState(2)
  const [out, setOut] = useState('')
  const [err, setErr] = useState<string | null>(null)
  const run = (min: boolean) => {
    setErr(null)
    try {
      setOut(min ? minifySql(sql) : formatSql(sql, { dialect, upper, indent }))
    } catch (e) {
      setErr((e as Error).message)
    }
  }
  return (
    <div className="space-y-4">
      <div className="grid gap-4 lg:grid-cols-2">
        <Area label="SQL input" value={sql} onChange={setSql} rows={12} />
        <Area label="Result" value={out} readOnly rows={12} />
      </div>
      <Row>
        <Button onClick={() => run(false)}>Format</Button>
        <Button variant="outline" onClick={() => run(true)}>Minify</Button>
        <select aria-label="Dialect" className={selectClass} value={dialect} onChange={(e) => setDialect(e.target.value as SqlLanguage)}>
          {DIALECTS.map((d) => <option key={d.id} value={d.id}>{d.label}</option>)}
        </select>
        <select aria-label="Indent" className={selectClass} value={indent} onChange={(e) => setIndent(Number(e.target.value))}>
          <option value={2}>2 spaces</option><option value={4}>4 spaces</option>
        </select>
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={upper} onChange={(e) => setUpper(e.target.checked)} /> Upper-case keywords</label>
        <CopyButton text={out} />
      </Row>
      <ErrorNote message={err} />
    </div>
  )
}
