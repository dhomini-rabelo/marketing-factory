import type { PlannedPost, PostCalendarParseResult } from '@/pages/seo/utils/post-calendar-types'

const REQUIRED_COLUMNS = ['data', 'título', 'consulta principal', 'intenção', 'tipo', 'motivo', 'notícia']
const CHANNEL_COLUMN = 'canal'
const STATUS_COLUMN = 'status'
const ALLOWED_COLUMNS = [...REQUIRED_COLUMNS, CHANNEL_COLUMN, STATUS_COLUMN]
const GENERATED_AT_PATTERN = /^Gerado em:\s*(\d{4}-\d{2}-\d{2})\s*$/m
const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/
const BLOG_CHANNEL = 'blog'
const IGNORED_CHANNEL = 'site'
const GENERATED_STATUS = 'gerado'
const EMPTY_NEWS_CELLS = ['', '—', '-']

type TableColumns = Record<string, number>

function splitRow(line: string): string[] {
  const trimmed = line.trim()
  const withoutEdges = trimmed.slice(1, trimmed.endsWith('|') ? -1 : undefined)

  return withoutEdges.split('|').map((cell) => cell.trim())
}

function isSeparatorRow(cells: string[]): boolean {
  return cells.every((cell) => /^:?-+:?$/.test(cell))
}

function readColumns(line: string): TableColumns | null {
  if (!line.trim().startsWith('|')) return null

  const names = splitRow(line).map((cell) => cell.toLowerCase())
  const isKnown = names.every((name) => ALLOWED_COLUMNS.includes(name))
  const hasRequired = REQUIRED_COLUMNS.every((name) => names.includes(name))

  if (!isKnown || !hasRequired || new Set(names).size !== names.length) return null

  return Object.fromEntries(names.map((name, index) => [name, index]))
}

type RowRead = { kind: 'post'; post: PlannedPost } | { kind: 'ignored' } | { kind: 'invalid' }

function readPost(cells: string[], columns: TableColumns): RowRead {
  if (cells.length !== Object.keys(columns).length) return { kind: 'invalid' }

  const cell = (name: string) => cells[columns[name]]
  const channel = columns[CHANNEL_COLUMN] === undefined ? BLOG_CHANNEL : cell(CHANNEL_COLUMN)

  if (!DATE_PATTERN.test(cell('data'))) return { kind: 'invalid' }
  if (channel === IGNORED_CHANNEL) return { kind: 'ignored' }
  if (channel !== BLOG_CHANNEL) return { kind: 'invalid' }

  return {
    kind: 'post',
    post: {
      date: cell('data'),
      title: cell('título'),
      mainQuery: cell('consulta principal'),
      intent: cell('intenção'),
      type: cell('tipo'),
      reason: cell('motivo'),
      newsUrl: EMPTY_NEWS_CELLS.includes(cell('notícia')) ? null : cell('notícia'),
      isGenerated: columns[STATUS_COLUMN] !== undefined && cell(STATUS_COLUMN).toLowerCase() === GENERATED_STATUS,
    },
  }
}

function readPosts(lines: string[]): PlannedPost[] | null {
  const headerIndex = lines.findIndex((line) => readColumns(line) !== null)

  if (headerIndex === -1) return null

  const columns = readColumns(lines[headerIndex]) as TableColumns
  const posts: PlannedPost[] = []

  for (const line of lines.slice(headerIndex + 1)) {
    if (!line.trim().startsWith('|')) break

    const cells = splitRow(line)

    if (isSeparatorRow(cells)) continue

    const row = readPost(cells, columns)

    if (row.kind === 'invalid') return null
    if (row.kind === 'post') posts.push(row.post)
  }

  return posts
}

const NOTHING_MISSING_MARKER = 'nada'

function readSection(lines: string[], heading: string): string[] {
  const start = lines.findIndex((line) => line.trim() === heading)

  if (start === -1) return []

  const items: string[] = []

  for (const line of lines.slice(start + 1)) {
    if (line.startsWith('## ')) break
    if (line.startsWith('- ')) items.push(line.slice(2).trim())
  }

  return items
}

export function parsePostCalendar(body: string): PostCalendarParseResult {
  const unformatted: PostCalendarParseResult = { kind: 'unformatted', text: body }
  const generatedAt = GENERATED_AT_PATTERN.exec(body)?.[1]

  if (!generatedAt) return unformatted

  const lines = body.split(/\r?\n/)
  const posts = readPosts(lines)

  if (!posts) return unformatted

  return {
    kind: 'parsed',
    calendar: {
      generatedAt,
      posts,
      sources: readSection(lines, '## Fontes'),
      missing: readSection(lines, '## O que faltou').filter((item) => item.toLowerCase() !== NOTHING_MISSING_MARKER),
    },
  }
}
