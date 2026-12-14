import { Button } from '@chirag127/oriz-shell/ui/button'
import { useMemo, useState } from 'react'
import { decodeUrl, encodeUrl, parseQuery, type UrlMode } from '../lib/urlcode'
import { Area, CopyButton, ErrorNote, Row, selectClass } from './common'

export default function UrlEncode() {
  const [dir, setDir] = useState<'encode' | 'decode'>('encode')
  const [mode, setMode] = useState<UrlMode>('component')
  const [plus, setPlus] = useState(false)
  const [text, setText] = useState('https://example.com/search?q=hello world&lang=en')
  const res = useMemo(() => {
    try {
      return { out: dir === 'encode' ? encodeUrl(text, mode) : decodeUrl(text, mode, plus), err: null as string | null }
    } catch (e) {
      return { out: '', err: (e as Error).message }
    }
  }, [dir, mode, plus, text])
  const params = useMemo(() => parseQuery(text), [text])
  return (
    <div className="space-y-4">
      <Row>
        <Button variant={dir === 'encode' ? 'default' : 'outline'} onClick={() => setDir('encode')}>Encode</Button>
        <Button variant={dir === 'decode' ? 'default' : 'outline'} onClick={() => setDir('decode')}>Decode</Button>
        <select aria-label="Scope" className={selectClass} value={mode} onChange={(e) => setMode(e.target.value as UrlMode)}>
          <option value="component">Component</option>
          <option value="full">Full URL</option>
        </select>
        {dir === 'decode' && <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={plus} onChange={(e) => setPlus(e.target.checked)} /> Plus is a space</label>}
      </Row>
      <div className="grid gap-4 lg:grid-cols-2">
        <Area label="Input" value={text} onChange={setText} rows={6} />
        <Area label="Result" value={res.out} readOnly rows={6} />
      </div>
      <ErrorNote message={res.err} />
      <CopyButton text={res.out} />
      {params.length > 0 && (
        <div className="overflow-x-auto rounded-md border">
          <table className="w-full text-sm">
            <caption className="p-2 text-left text-sm font-medium">Query parameters</caption>
            <thead className="bg-muted/50 text-left"><tr><th className="p-2">Key</th><th className="p-2">Value</th></tr></thead>
            <tbody>{params.map((p, i) => <tr key={i} className="border-t font-mono"><td className="p-2">{p.key}</td><td className="p-2">{p.value}</td></tr>)}</tbody>
          </table>
        </div>
      )}
    </div>
  )
}
