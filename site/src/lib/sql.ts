import { format, type SqlLanguage } from 'sql-formatter'

export const DIALECTS: { id: SqlLanguage; label: string }[] = [
  { id: 'sql', label: 'Standard SQL' },
  { id: 'postgresql', label: 'PostgreSQL' },
  { id: 'mysql', label: 'MySQL' },
  { id: 'mariadb', label: 'MariaDB' },
  { id: 'sqlite', label: 'SQLite' },
  { id: 'transactsql', label: 'SQL Server (T-SQL)' },
  { id: 'plsql', label: 'Oracle PL/SQL' },
  { id: 'bigquery', label: 'BigQuery' },
]

export interface SqlOptions {
  dialect?: SqlLanguage
  indent?: number
  upper?: boolean
}

/** Pretty print SQL. Throws a readable error when the text cannot be parsed. */
export function formatSql(sql: string, opts: SqlOptions = {}): string {
  if (!sql.trim()) return ''
  try {
    return format(sql, {
      language: opts.dialect ?? 'sql',
      tabWidth: opts.indent ?? 2,
      keywordCase: opts.upper === false ? 'preserve' : 'upper',
    })
  } catch (e) {
    throw new Error((e as Error).message.split('\n')[0])
  }
}

/** Collapse SQL onto one line, removing comments and extra spaces. */
export function minifySql(sql: string): string {
  return sql
    .replace(/--[^\n]*/g, '')
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/\s+/g, ' ')
    .replace(/\s*([(),;])\s*/g, '$1 ')
    .trim()
    .replace(/\s+$/, '')
}
