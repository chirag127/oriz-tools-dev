import { useMemo, useState } from 'react'
import { calcSubnet, splitSubnet } from '../lib/subnet'
import { CopyButton, ErrorNote, Field, inputClass, selectClass } from './common'

export default function Subnet() {
  const [input, setInput] = useState('192.168.1.10/24')
  const [split, setSplit] = useState(26)
  const res = useMemo(() => {
    try {
      const info = calcSubnet(input)
      return { info, err: null as string | null, parts: info.prefix < 32 ? splitSubnet(input, Math.max(split, info.prefix)) : [] }
    } catch (e) {
      return { info: null, err: (e as Error).message, parts: [] as string[] }
    }
  }, [input, split])
  const rows = res.info
    ? ([
        ['Address', res.info.address], ['Prefix', `/${res.info.prefix}`], ['Netmask', res.info.netmask], ['Wildcard', res.info.wildcard],
        ['Network', res.info.network], ['Broadcast', res.info.broadcast], ['First host', res.info.firstHost], ['Last host', res.info.lastHost],
        ['Total addresses', res.info.totalAddresses.toLocaleString()], ['Usable hosts', res.info.usableHosts.toLocaleString()],
        ['Mask in binary', res.info.binaryMask], ['Class', res.info.ipClass], ['Private range', res.info.isPrivate ? 'Yes' : 'No'],
      ] as [string, string][])
    : []
  return (
    <div className="space-y-4">
      <Field label="IPv4 address with prefix or netmask">
        <input className={inputClass} value={input} onChange={(e) => setInput(e.target.value)} spellCheck={false} />
      </Field>
      <ErrorNote message={res.err} />
      {rows.length > 0 && (
        <dl className="grid gap-x-6 gap-y-1 text-sm sm:grid-cols-2">
          {rows.map(([k, v]) => <div key={k} className="flex justify-between gap-3 border-b py-1"><dt className="text-muted-foreground">{k}</dt><dd className="font-mono">{v}</dd></div>)}
        </dl>
      )}
      {res.info && res.info.prefix < 32 && (
        <div className="space-y-2">
          <label className="flex items-center gap-2 text-sm font-medium">Split into
            <select className={selectClass} value={split} onChange={(e) => setSplit(Number(e.target.value))}>
              {Array.from({ length: 32 - res.info.prefix }, (_, i) => res.info!.prefix + i + 1).map((p) => <option key={p} value={p}>/{p}</option>)}
            </select>
          </label>
          <ul className="grid gap-1 font-mono text-sm sm:grid-cols-2">{res.parts.map((p) => <li key={p}>{p}</li>)}</ul>
          <CopyButton text={res.parts.join('\n')} label="Copy list" />
        </div>
      )}
    </div>
  )
}
