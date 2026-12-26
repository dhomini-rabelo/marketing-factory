import type { ResearchBlock } from '@/pages/reddit/utils/research-blocks'
import { SIDE_LABELS, isEmptyCell, isGapRow } from '@/pages/reddit/utils/research-contract'
import type { InlineReader, TallyQuote, TallyRow, TallyView } from '@/pages/reddit/utils/research-view'

const VISIBLE_ROWS = 5
const APART_ITEM_PREFIX = 'não dá para saber'
const ABSENT_QUOTE_PREFIX = 'sem frase'
const COUNT_PATTERN = /^(\d[\d.]*) de /
const EDGE_QUOTES_PATTERN = /^["“”]+|["“”]+$/g

type TallyBlock = Extract<ResearchBlock, { kind: 'tally' }>

function buildQuote(quote: string, inline: InlineReader): TallyQuote {
  const isAbsent = isEmptyCell(quote) || quote.toLowerCase().startsWith(ABSENT_QUOTE_PREFIX)

  if (!isAbsent) return { kind: 'quoted', text: inline(quote.replace(EDGE_QUOTES_PATTERN, '')) }

  return { kind: 'absent', text: inline(isEmptyCell(quote) ? ABSENT_QUOTE_PREFIX : quote) }
}

function buildRow(cells: string[], inline: InlineReader): TallyRow {
  const [item, count, quote, translation, source] = cells
  const readFilled = (cell: string) => (isEmptyCell(cell) ? null : inline(cell))

  return {
    item: inline(item),
    count: readFilled(count),
    isSingleSighting: COUNT_PATTERN.exec(count)?.[1] === '1',
    quote: buildQuote(quote, inline),
    translation: readFilled(translation),
    source: readFilled(source),
  }
}

export function buildTallyView(block: TallyBlock, inline: InlineReader): TallyView {
  const counted = block.rows.filter((cells) => !isGapRow(cells))
  const isApart = (cells: string[]) => cells[0].toLowerCase().startsWith(APART_ITEM_PREFIX)
  const main = counted.filter((cells) => !isApart(cells))
  const visibleCount = main.length > VISIBLE_ROWS + 1 ? VISIBLE_ROWS : main.length
  const toRows = (rows: string[][]) => rows.map((cells) => buildRow(cells, inline))

  return {
    side: block.side,
    label: SIDE_LABELS[block.side],
    rows: toRows(main.slice(0, visibleCount)),
    hiddenRows: toRows(main.slice(visibleCount)),
    apartRows: toRows(counted.filter(isApart)),
    gaps: block.rows.filter(isGapRow).map((cells) =>
      cells
        .slice(1)
        .filter((cell) => !isEmptyCell(cell))
        .map(inline),
    ),
  }
}
