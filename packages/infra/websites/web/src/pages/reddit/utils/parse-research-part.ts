import { parseResearchAnalysis } from '@/pages/reddit/utils/parse-research-analysis'
import { parseResearchTable, type ParsedTable } from '@/pages/reddit/utils/parse-research-table'
import { readBlockMarker, type BlockMarker } from '@/pages/reddit/utils/read-block-marker'
import type { ResearchBlock, ResearchPart } from '@/pages/reddit/utils/research-blocks'
import { TALLY_COLUMNS } from '@/pages/reddit/utils/research-contract'
import { startsBlock } from '@/pages/reddit/utils/starts-block'

const COMMENT_PATTERN = /^<!--.*-->$/
const QUOTE_PREFIX_PATTERN = /^[> ]+/
const LIST_START_PATTERN = /^(- |\d+\. )/
const LIST_ITEM_PATTERN = /^(?:-|\d+\.) (.*)/
const HEADING_PATTERN = /^#{1,6} /
const INDENTED_PATTERN = /^[ \t]/

type ReadBlock = {
  block: ResearchBlock | null
  nextLineIndex: number
}

function findFilledLine(lines: string[], start: number): number {
  let lineIndex = start
  while (lineIndex < lines.length && !lines[lineIndex].trim()) lineIndex += 1

  return lineIndex
}

function readQuoted(lines: string[], start: number): { text: string; nextLineIndex: number } {
  const texts: string[] = []
  let lineIndex = start

  while (lines[lineIndex]?.trim().startsWith('>')) {
    texts.push(lines[lineIndex].trim().replace(QUOTE_PREFIX_PATTERN, ''))
    lineIndex += 1
  }

  return { text: texts.join(' '), nextLineIndex: lineIndex }
}

function toTableBlock(table: ParsedTable, marker: BlockMarker | null): ResearchBlock {
  const isTally =
    marker?.kind === 'contagem' &&
    table.head.join('|') === TALLY_COLUMNS.join('|') &&
    table.rows.every((row) => row.length === TALLY_COLUMNS.length)

  if (isTally) return { kind: 'tally', side: marker.side, rows: table.rows }

  const width = Math.max(table.head.length, ...table.rows.map((row) => row.length))
  const pad = (cells: string[]) => Array.from({ length: width }, (_, column) => cells[column] ?? '')

  return {
    kind: 'table',
    head: pad(table.head),
    rows: table.rows.map(pad),
    visibleColumns: marker?.kind === 'ficha' ? marker.visibleColumns : null,
  }
}

function readTableBlock(lines: string[], start: number, marker: BlockMarker | null): ReadBlock {
  const table = parseResearchTable(lines, start)

  return { block: toTableBlock(table, marker), nextLineIndex: table.nextLineIndex }
}

function readMarked(lines: string[], start: number): ReadBlock {
  const marker = readBlockMarker(lines[start].trim())
  const targetIndex = findFilledLine(lines, start + 1)
  const target = lines[targetIndex]?.trim() ?? ''

  if (marker?.kind === 'aviso' && target.startsWith('>')) {
    const quoted = readQuoted(lines, targetIndex)

    return { block: { kind: 'warning', text: quoted.text }, nextLineIndex: quoted.nextLineIndex }
  }

  if (marker && marker.kind !== 'aviso' && target.startsWith('|')) return readTableBlock(lines, targetIndex, marker)

  return { block: null, nextLineIndex: start + 1 }
}

function readList(lines: string[], start: number): ReadBlock {
  const items: string[] = []
  let lineIndex = start

  for (; lineIndex < lines.length; lineIndex += 1) {
    const line = lines[lineIndex].trim()
    const item = LIST_ITEM_PATTERN.exec(line)

    if (item) {
      items.push(item[1])
    } else if (line && INDENTED_PATTERN.test(lines[lineIndex])) {
      items[items.length - 1] += ` ${line}`
    } else if (line || !LIST_ITEM_PATTERN.test(lines[lineIndex + 1]?.trim() ?? '')) {
      break
    }
  }

  const ordered = /^\d/.test(lines[start].trim())

  return { block: { kind: 'list', ordered, items }, nextLineIndex: lineIndex }
}

function readParagraph(lines: string[], start: number): ReadBlock {
  const texts = [lines[start].trim().replace(HEADING_PATTERN, '')]
  let lineIndex = start + 1

  while (lines[lineIndex]?.trim() && !startsBlock(lines[lineIndex].trim())) {
    texts.push(lines[lineIndex].trim())
    lineIndex += 1
  }

  return { block: { kind: 'paragraph', text: texts.join(' ') }, nextLineIndex: lineIndex }
}

function readBlock(lines: string[], start: number): ReadBlock {
  const line = lines[start].trim()

  if (!line || line.startsWith('```')) return { block: null, nextLineIndex: start + 1 }
  if (COMMENT_PATTERN.test(line)) return readMarked(lines, start)
  if (line.startsWith('### ')) return parseResearchAnalysis(lines, start)
  if (line.startsWith('|')) return readTableBlock(lines, start, null)
  if (LIST_START_PATTERN.test(line)) return readList(lines, start)

  if (line.startsWith('>')) {
    const quoted = readQuoted(lines, start)

    return { block: { kind: 'quote', text: quoted.text }, nextLineIndex: quoted.nextLineIndex }
  }

  return readParagraph(lines, start)
}

export function parseResearchPart(body: string): ResearchPart {
  const lines = body.replace(/^\uFEFF/, '').split(/\r?\n/)
  const hasTitle = lines[0].startsWith('# ')
  const part: ResearchPart = {
    title: hasTitle ? lines[0].slice(2).trim() : '',
    lead: '',
    groups: [{ title: null, blocks: [] }],
  }
  let lineIndex = findFilledLine(lines, hasTitle ? 1 : 0)

  if (lines[lineIndex]?.startsWith('>')) {
    part.lead = lines[lineIndex].replace(QUOTE_PREFIX_PATTERN, '').trim()
    lineIndex += 1
  }

  while (lineIndex < lines.length) {
    const line = lines[lineIndex].trim()

    if (line.startsWith('## ')) {
      part.groups.push({ title: line.slice(3).trim(), blocks: [] })
      lineIndex += 1
      continue
    }

    const read = readBlock(lines, lineIndex)
    if (read.block) part.groups[part.groups.length - 1].blocks.push(read.block)
    lineIndex = read.nextLineIndex
  }

  return part
}
