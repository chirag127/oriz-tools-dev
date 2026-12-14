import { Button } from '@chirag127/oriz-shell/ui/button'
import { useEffect, useState } from 'react'
import { svgToBlob, svgToPngBlob } from '../lib/export'
import { renderMermaid } from '../lib/mermaid'
import { TEMPLATES } from '../lib/templates'
import { Area, ErrorNote, Row, download, selectClass } from './common'

export default function Diagram() {
  const [code, setCode] = useState(TEMPLATES[0].code)
  const [svg, setSvg] = useState('')
  const [err, setErr] = useState<string | null>(null)
  useEffect(() => {
    let live = true
    const t = setTimeout(() => {
      renderMermaid(code)
        .then((r) => {
          if (live) {
            setSvg(r.svg)
            setErr(null)
          }
        })
        .catch((e) => live && setErr((e as Error).message))
    }, 400)
    return () => {
      live = false
      clearTimeout(t)
    }
  }, [code])
  return (
    <div className="space-y-4">
      <Row>
        <select aria-label="Template" className={selectClass} onChange={(e) => setCode(TEMPLATES.find((t) => t.id === e.target.value)?.code ?? code)} defaultValue="">
          <option value="" disabled>Template</option>
          {TEMPLATES.map((t) => <option key={t.id} value={t.id}>{t.label}</option>)}
        </select>
        <Button variant="outline" disabled={!svg} onClick={() => download('diagram.svg', svgToBlob(svg))}>Download SVG</Button>
        <Button variant="outline" disabled={!svg} onClick={async () => download('diagram.png', await svgToPngBlob(svg))}>Download PNG</Button>
      </Row>
      <div className="grid gap-4 lg:grid-cols-2">
        <Area label="Mermaid code" value={code} onChange={setCode} rows={16} />
        <div className="space-y-2">
          <span className="text-sm font-medium">Preview</span>
          <div className="min-h-64 overflow-auto rounded-md border bg-white p-2" dangerouslySetInnerHTML={{ __html: svg }} />
        </div>
      </div>
      <ErrorNote message={err} />
    </div>
  )
}
