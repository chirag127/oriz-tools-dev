import { Button } from '@chirag127/oriz-shell/ui/button'
import { Textarea } from '@chirag127/oriz-shell/ui/textarea'
import { CheckIcon, CopyIcon } from 'lucide-react'
import { useState, type ReactNode } from 'react'

export function CopyButton({ text, label = 'Copy' }: { text: string; label?: string }) {
  const [done, setDone] = useState(false)
  return (
    <Button
      type="button"
      variant="outline"
      size="sm"
      disabled={!text}
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(text)
          setDone(true)
          setTimeout(() => setDone(false), 1500)
        } catch {
          setDone(false)
        }
      }}
    >
      {done ? <CheckIcon /> : <CopyIcon />}
      {done ? 'Copied' : label}
    </Button>
  )
}

export function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="block space-y-1.5 text-sm font-medium">
      <span>{label}</span>
      {children}
    </label>
  )
}

export function Area(props: { label: string; value: string; onChange?: (v: string) => void; rows?: number; readOnly?: boolean; placeholder?: string }) {
  return (
    <Field label={props.label}>
      <Textarea
        className="font-mono text-sm"
        rows={props.rows ?? 10}
        value={props.value}
        readOnly={props.readOnly}
        placeholder={props.placeholder}
        spellCheck={false}
        onChange={(e) => props.onChange?.(e.target.value)}
      />
    </Field>
  )
}

export function ErrorNote({ message }: { message?: string | null }) {
  if (!message) return null
  return (
    <p role="alert" className="rounded-md border border-destructive/40 bg-destructive/10 px-3 py-2 text-sm text-destructive">
      {message}
    </p>
  )
}

export function Row({ children }: { children: ReactNode }) {
  return <div className="flex flex-wrap items-center gap-2">{children}</div>
}

export const selectClass = 'h-9 rounded-md border bg-background px-2 text-sm'
export const inputClass = 'h-9 w-full rounded-md border bg-background px-2 text-sm font-mono'

export function download(name: string, blob: Blob) {
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = name
  a.click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}
