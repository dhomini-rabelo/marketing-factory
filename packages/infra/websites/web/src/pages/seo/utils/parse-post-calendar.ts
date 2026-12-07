import type {
  PlannedPost,
  PostCalendarParseResult,
  PostChannel,
} from '@/pages/seo/utils/post-calendar-types'

const HEADER_CELLS = [
  'data',
  'canal',
  'título',
  'consulta principal',
  'intenção',
  'tipo',
  'motivo',
  'notícia',
]
const GENERATED_AT_PATTERN = /^Gerado em:\s*(\d{4}-\d{2}-\d{2})\s*$/m
const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/
const CHANNELS: PostChannel[] = ['blog', 'site']
const EMPTY_NEWS_CELLS = ['', '—', '-']

function splitRow(line: string): string[] {
  const trimmed = line.trim()
  const withoutEdges = trimmed.slice(1, trimmed.endsWith('|') ? -1 : undefined)

  return withoutEdges.split('|').map((cell) => cell.trim())
}

function isChannel(value: string): value is PostChannel {
  return CHANNELS.some((channel) => channel === value)
}

function isSeparatorRow(cells: string[]): boolean {
  return cells.every((cell) => /^:?-+:?$/.test(cell))
}

function readPost(cells: string[]): PlannedPost | null {
  if (cells.length !== HEADER_CELLS.length) return null

  const [date, channel, title, mainQuery, intent, type, reason, news] = cells

  if (!DATE_PATTERN.test(date) || !isChannel(channel)) return null

  return {
    date,
    channel,
    title,
    mainQuery,
    intent,
    type,
    reason,
    newsUrl: EMPTY_NEWS_CELLS.includes(news) ? null : news,
  }
}

function readPosts(lines: string[]): PlannedPost[] | null {
  const headerIndex = lines.findIndex((line) => {
    if (!line.trim().startsWith('|')) return false

    const cells = splitRow(line).map((cell) => cell.toLowerCase())

    return cells.length === HEADER_CELLS.length && cells.every((cell, index) => cell === HEADER_CELLS[index])
  })

  if (headerIndex === -1) return null

  const posts: PlannedPost[] = []

  for (const line of lines.slice(headerIndex + 1)) {
    if (!line.trim().startsWith('|')) break

    const cells = splitRow(line)

    if (isSeparatorRow(cells)) continue

    const post = readPost(cells)

    if (!post) return null

    posts.push(post)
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
