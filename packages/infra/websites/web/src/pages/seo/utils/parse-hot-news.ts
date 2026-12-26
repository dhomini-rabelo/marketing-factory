import type {
  DiscardedNews,
  HotNewsItem,
  HotNewsParseResult,
} from '@/pages/seo/utils/hot-news-types'

const HEADER_CELLS = ['data', 'título', 'fonte', 'link', 'resumo', 'por que importa', 'gancho', 'verificação']
const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/
const RESEARCHED_AT_PATTERN = /^Pesquisado em:\s*(\d{4}-\d{2}-\d{2})\s*$/m
const WINDOW_PATTERN = /^Janela:\s*(\d{4}-\d{2}-\d{2}) a (\d{4}-\d{2}-\d{2})\s*$/m
const RESEARCHED_BY_PATTERN = /^Pesquisado por:[ \t]*(\S.*?)\s*$/m
const NICHE_PATTERN = /^Nicho usado:[ \t]*(\S.*?)\s*$/m
const DISCARDED_LINE_PATTERN = /^(.+):\s*(\d+)$/
const NOTHING_ITEM = 'nada'
const VERIFIED = 'verificada'
const NOT_VERIFIED = 'não verificada'

function splitRow(line: string): string[] {
  const trimmed = line.trim()
  const withoutEdges = trimmed.slice(1, trimmed.endsWith('|') ? -1 : undefined)

  return withoutEdges.split('|').map((cell) => cell.trim())
}

function isSeparatorRow(cells: string[]): boolean {
  return cells.every((cell) => /^:?-+:?$/.test(cell))
}

function readItem(cells: string[]): HotNewsItem | null {
  if (cells.length !== HEADER_CELLS.length) return null

  const [publishedAt, title, source, url, summary, whyItMatters, hook, verification] = cells

  if (!DATE_PATTERN.test(publishedAt) || !url) return null
  if (verification !== VERIFIED && verification !== NOT_VERIFIED) return null

  return {
    publishedAt,
    title,
    source,
    url,
    summary,
    whyItMatters,
    hook,
    isVerified: verification === VERIFIED,
  }
}

function sortByNewest(items: HotNewsItem[]): HotNewsItem[] {
  return items
    .map((item, index) => ({ item, index }))
    .sort((first, second) => {
      if (first.item.publishedAt === second.item.publishedAt) return first.index - second.index

      return first.item.publishedAt < second.item.publishedAt ? 1 : -1
    })
    .map(({ item }) => item)
}

function readItems(lines: string[]): HotNewsItem[] | null {
  const headerIndex = lines.findIndex((line) => {
    if (!line.trim().startsWith('|')) return false

    const cells = splitRow(line).map((cell) => cell.toLowerCase())

    return cells.length === HEADER_CELLS.length && cells.every((cell, index) => cell === HEADER_CELLS[index])
  })

  if (headerIndex === -1) return null

  const items: HotNewsItem[] = []

  for (const line of lines.slice(headerIndex + 1)) {
    if (!line.trim().startsWith('|')) break

    const cells = splitRow(line)

    if (isSeparatorRow(cells)) continue

    const item = readItem(cells)

    if (!item) return null

    items.push(item)
  }

  return sortByNewest(items)
}

function readSection(lines: string[], heading: string): string[] {
  const start = lines.findIndex((line) => line.trim() === heading)

  if (start === -1) return []

  const items: string[] = []

  for (const line of lines.slice(start + 1)) {
    if (line.startsWith('## ')) break
    if (line.startsWith('- ')) items.push(line.slice(2).trim())
  }

  return items.filter((item) => item !== NOTHING_ITEM)
}

function readDiscarded(lines: string[]): DiscardedNews[] | null {
  const discarded: DiscardedNews[] = []

  for (const line of readSection(lines, '## Descartadas')) {
    const match = DISCARDED_LINE_PATTERN.exec(line)

    if (!match) return null

    discarded.push({ reason: match[1].trim(), count: Number(match[2]) })
  }

  return discarded
}

export function parseHotNews(body: string): HotNewsParseResult {
  const unformatted: HotNewsParseResult = { kind: 'unformatted', text: body }
  const researchedAt = RESEARCHED_AT_PATTERN.exec(body)?.[1]
  const window = WINDOW_PATTERN.exec(body)
  const researchedBy = RESEARCHED_BY_PATTERN.exec(body)?.[1]
  const niche = NICHE_PATTERN.exec(body)?.[1]

  if (!researchedAt || !window || !researchedBy || !niche) return unformatted

  const lines = body.split(/\r?\n/)
  const items = readItems(lines)
  const discarded = readDiscarded(lines)

  if (!items || !discarded) return unformatted

  return {
    kind: 'parsed',
    research: {
      researchedAt,
      windowStart: window[1],
      windowEnd: window[2],
      researchedBy,
      niche,
      items,
      discarded,
      missing: readSection(lines, '## O que faltou'),
    },
  }
}
