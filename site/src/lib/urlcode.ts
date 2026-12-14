export type UrlMode = 'component' | 'full'

/** Percent-encode. "component" encodes everything unsafe; "full" keeps URL punctuation. */
export function encodeUrl(text: string, mode: UrlMode = 'component'): string {
  return mode === 'full' ? encodeURI(text) : encodeURIComponent(text)
}

/** Percent-decode. "+" is turned into a space when plus is true (form encoding). */
export function decodeUrl(text: string, mode: UrlMode = 'component', plus = false): string {
  const input = plus ? text.replace(/\+/g, ' ') : text
  try {
    return mode === 'full' ? decodeURI(input) : decodeURIComponent(input)
  } catch {
    throw new Error('Invalid percent-encoding in the input')
  }
}

export interface QueryParam {
  key: string
  value: string
}

/** Split the query string of a URL (or a bare "a=1&b=2") into decoded pairs. */
export function parseQuery(input: string): QueryParam[] {
  const q = input.includes('?') ? input.slice(input.indexOf('?') + 1).split('#')[0] : input.split('#')[0]
  if (!q) return []
  return [...new URLSearchParams(q).entries()].map(([key, value]) => ({ key, value }))
}

/** Build a query string from pairs. */
export function buildQuery(params: QueryParam[]): string {
  return params
    .filter((p) => p.key !== '')
    .map((p) => `${encodeURIComponent(p.key)}=${encodeURIComponent(p.value)}`)
    .join('&')
}
