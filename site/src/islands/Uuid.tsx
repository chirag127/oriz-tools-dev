import { Button } from '@chirag127/oriz-shell/ui/button'
import { useMemo, useState } from 'react'
import { generateUuids, inspectUuid, type UuidVersion } from '../lib/uuid'
import { Area, CopyButton, Field, Row, inputClass, selectClass } from './common'

export default function Uuid() {
  const [version, setVersion] = useState<UuidVersion>('v4')
  const [count, setCount] = useState(5)
  const [list, setList] = useState<string[]>([])
  const [upper, setUpper] = useState(false)
  const [check, setCheck] = useState('')
  const info = useMemo(() => (check.trim() ? inspectUuid(check) : null), [check])
  const text = list.map((u) => (upper ? u.toUpperCase() : u)).join('\n')
  const gen = () => setList(generateUuids(count, version))
  return (
    <div className="space-y-4">
      <Row>
        <select aria-label="Version" className={selectClass} value={version} onChange={(e) => setVersion(e.target.value as UuidVersion)}>
          <option value="v4">Version 4 (random)</option><option value="v7">Version 7 (time ordered)</option><option value="nil">Nil</option><option value="max">Max</option>
        </select>
        <input aria-label="Count" type="number" min={1} max={1000} className="h-9 w-24 rounded-md border bg-background px-2 text-sm" value={count} onChange={(e) => setCount(Number(e.target.value))} />
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={upper} onChange={(e) => setUpper(e.target.checked)} /> Upper case</label>
        <Button onClick={gen}>Generate</Button>
        <CopyButton text={text} label="Copy all" />
      </Row>
      <Area label="Generated UUIDs" value={text} readOnly rows={8} placeholder="Press Generate" />
      <Field label="Inspect a UUID">
        <input className={inputClass} value={check} onChange={(e) => setCheck(e.target.value)} spellCheck={false} />
      </Field>
      {info && (
        <p className="text-sm" role="status">
          {info.valid ? `Valid. Version ${info.version}, variant ${info.variant}.${info.timestamp ? ` Time: ${info.timestamp.toISOString()}.` : ''}` : 'Not a valid UUID.'}
        </p>
      )}
    </div>
  )
}
