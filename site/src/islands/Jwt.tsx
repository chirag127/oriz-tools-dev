import { useEffect, useMemo, useState } from 'react'
import { decodeJwt, jwtStatus, verifyHmac, type DecodedJwt } from '../lib/jwt'
import { Area, CopyButton, ErrorNote, Field, inputClass } from './common'

const b64u = (o: unknown) => btoa(JSON.stringify(o)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
const SAMPLE = `${b64u({ alg: 'HS256', typ: 'JWT' })}.${b64u({ sub: 'demo-user', name: 'Demo User', iat: 1516239022 })}.c2lnbmF0dXJl`

export default function Jwt() {
  const [token, setToken] = useState(SAMPLE)
  const [secret, setSecret] = useState('')
  const [verified, setVerified] = useState<string>('')
  const dec = useMemo<{ d?: DecodedJwt; err?: string }>(() => {
    if (!token.trim()) return {}
    try {
      return { d: decodeJwt(token) }
    } catch (e) {
      return { err: (e as Error).message }
    }
  }, [token])

  useEffect(() => {
    let live = true
    setVerified('')
    if (!dec.d || !secret) return
    verifyHmac(token, secret)
      .then((ok) => live && setVerified(ok ? 'Signature is valid.' : 'Signature does NOT match this secret.'))
      .catch((e) => live && setVerified((e as Error).message))
    return () => {
      live = false
    }
  }, [token, secret, dec.d])

  const status = dec.d ? jwtStatus(dec.d) : null
  const label = { expired: 'Expired', 'not-yet-valid': 'Not valid yet', valid: 'Not expired', 'no-expiry': 'No expiry claim' } as const
  const header = dec.d ? JSON.stringify(dec.d.header, null, 2) : ''
  const payload = dec.d ? JSON.stringify(dec.d.payload, null, 2) : ''
  return (
    <div className="space-y-4">
      <Area label="Encoded token" value={token} onChange={setToken} rows={5} />
      <ErrorNote message={dec.err} />
      {dec.d && (
        <>
          <div className="grid gap-4 lg:grid-cols-2">
            <Area label="Header" value={header} readOnly rows={8} />
            <Area label="Payload" value={payload} readOnly rows={8} />
          </div>
          <div className="flex flex-wrap items-center gap-3 text-sm">
            {status && <span className="rounded-md border px-2 py-1 font-medium">{label[status]}</span>}
            {dec.d.issuedAt && <span>Issued: {dec.d.issuedAt.toISOString()}</span>}
            {dec.d.expiresAt && <span>Expires: {dec.d.expiresAt.toISOString()}</span>}
            <CopyButton text={payload} label="Copy payload" />
          </div>
          <Field label="Secret (for HS256, HS384, HS512)">
            <input className={inputClass} type="password" value={secret} onChange={(e) => setSecret(e.target.value)} autoComplete="off" />
          </Field>
          {verified && <p className="text-sm" role="status">{verified}</p>}
        </>
      )}
    </div>
  )
}
