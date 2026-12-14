import { Button } from '@chirag127/oriz-shell/ui/button'
import { useMemo, useState } from 'react'
import { bytesToBase64, decodeText, encodeText, toDataUrl } from '../lib/base64'
import { Area, CopyButton, ErrorNote, Row } from './common'

export default function Base64() {
  const [mode, setMode] = useState<'encode' | 'decode'>('encode')
  const [text, setText] = useState('Hello, ORIZ')
  const [urlSafe, setUrlSafe] = useState(false)
  const [pad, setPad] = useState(true)
  const [fileOut, setFileOut] = useState('')
  const [fileUrl, setFileUrl] = useState('')

  const res = useMemo(() => {
    try {
      return { out: mode === 'encode' ? encodeText(text, { urlSafe, padding: pad }) : decodeText(text), err: null as string | null }
    } catch (e) {
      return { out: '', err: (e as Error).message }
    }
  }, [mode, text, urlSafe, pad])

  const onFile = async (f: File | undefined) => {
    if (!f) return
    const bytes = new Uint8Array(await f.arrayBuffer())
    setFileOut(bytesToBase64(bytes, { urlSafe, padding: pad }))
    setFileUrl(toDataUrl(bytes, f.type))
  }

  return (
    <div className="space-y-4">
      <Row>
        <Button variant={mode === 'encode' ? 'default' : 'outline'} onClick={() => setMode('encode')}>Encode</Button>
        <Button variant={mode === 'decode' ? 'default' : 'outline'} onClick={() => setMode('decode')}>Decode</Button>
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={urlSafe} onChange={(e) => setUrlSafe(e.target.checked)} /> URL-safe</label>
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={pad} onChange={(e) => setPad(e.target.checked)} /> Padding</label>
      </Row>
      <div className="grid gap-4 lg:grid-cols-2">
        <Area label={mode === 'encode' ? 'Text' : 'Base64'} value={text} onChange={setText} rows={8} />
        <Area label="Result" value={res.out} readOnly rows={8} />
      </div>
      <ErrorNote message={res.err} />
      <CopyButton text={res.out} />
      <div className="space-y-2 rounded-md border p-3">
        <label className="block text-sm font-medium">
          File to Base64
          <input type="file" className="mt-1 block text-sm" onChange={(e) => onFile(e.target.files?.[0])} />
        </label>
        {fileOut && (
          <Row>
            <CopyButton text={fileOut} label="Copy Base64" />
            <CopyButton text={fileUrl} label="Copy data URL" />
            <span className="text-sm text-muted-foreground">{fileOut.length} characters</span>
          </Row>
        )}
      </div>
    </div>
  )
}
