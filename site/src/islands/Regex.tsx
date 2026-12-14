import { useMemo, useState } from 'react'
import { replaceRegex, runRegex } from '../lib/regex'
import { Area, CopyButton, ErrorNote, Field, inputClass } from './common'

export default function Regex() {
  const [pattern, setPattern] = useState('(?<word>\\b\\w{5}\\b)')
  const [flags, setFlags] = useState('g')
  const [text, setText] = useState('Hello world, these words have five letters.')
  const [repl, setRepl] = useState('[$<word>]')
  const res = useMemo(() => runRegex(pattern, flags, text), [pattern, flags, text])
  const replaced = useMemo(() => {
    if (!pattern || !res.ok) return ''
    try {
      return replaceRegex(pattern, flags, text, repl)
    } catch {
      return ''
    }
  }, [pattern, flags, text, repl, res.ok])

  const pieces: { t: string; hit: boolean }[] = []
  if (res.ok) {
    let last = 0
    for (const m of res.matches) {
      if (m.text === '') continue
      pieces.push({ t: text.slice(last, m.index), hit: false }, { t: m.text, hit: true })
      last = m.index + m.text.length
    }
    pieces.push({ t: text.slice(last), hit: false })
  }

  return (
    <div className="space-y-4">
      <div className="grid gap-3 sm:grid-cols-[1fr_8rem]">
        <Field label="Pattern">
          <input className={inputClass} value={pattern} onChange={(e) => setPattern(e.target.value)} spellCheck={false} />
        </Field>
        <Field label="Flags">
          <input className={inputClass} value={flags} onChange={(e) => setFlags(e.target.value)} spellCheck={false} />
        </Field>
      </div>
      <Area label="Test text" value={text} onChange={setText} rows={8} />
      <ErrorNote message={res.ok ? null : res.error} />
      {res.ok && (
        <>
          <p className="text-sm text-muted-foreground">
            {res.matches.length} match{res.matches.length === 1 ? '' : 'es'}
            {res.truncated ? ' (stopped at 1000)' : ''}
          </p>
          <pre className="whitespace-pre-wrap break-words rounded-md border bg-muted/40 p-3 text-sm" aria-label="Highlighted text">
            {pieces.map((p, i) => (p.hit ? <mark key={i} className="rounded bg-primary/30 px-0.5">{p.t}</mark> : <span key={i}>{p.t}</span>))}
          </pre>
          {res.matches.length > 0 && (
            <div className="overflow-x-auto rounded-md border">
              <table className="w-full text-sm">
                <thead className="bg-muted/50 text-left">
                  <tr><th className="p-2">#</th><th className="p-2">Index</th><th className="p-2">Match</th><th className="p-2">Groups</th></tr>
                </thead>
                <tbody>
                  {res.matches.slice(0, 200).map((m, i) => (
                    <tr key={i} className="border-t font-mono">
                      <td className="p-2">{i + 1}</td>
                      <td className="p-2">{m.index}</td>
                      <td className="p-2">{m.text}</td>
                      <td className="p-2">{[...m.groups.map((g, k) => `$${k + 1}=${g}`), ...Object.entries(m.named).map(([k, v]) => `${k}=${v}`)].join('  ')}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </>
      )}
      <Field label="Replacement (optional)">
        <input className={inputClass} value={repl} onChange={(e) => setRepl(e.target.value)} spellCheck={false} />
      </Field>
      <Area label="Replaced text" value={replaced} readOnly rows={5} />
      <CopyButton text={replaced} />
    </div>
  )
}
