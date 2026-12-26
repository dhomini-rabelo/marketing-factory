import { assembleSegments, type GroupItem } from '@/pages/reddit/utils/assemble-segments'
import { buildAnalysisCard } from '@/pages/reddit/utils/build-analysis-card'
import { buildFinding } from '@/pages/reddit/utils/build-finding'
import { buildTallyView } from '@/pages/reddit/utils/build-tally-view'
import type { ResearchBlock, ResearchGroup } from '@/pages/reddit/utils/research-blocks'
import { isFindingsGroup } from '@/pages/reddit/utils/research-contract'
import type { InlineReader, Segment } from '@/pages/reddit/utils/research-view'

type TallyBlock = Extract<ResearchBlock, { kind: 'tally' }>

type GroupPayload = {
  group: ResearchGroup
  isSynthesis: boolean
  inline: InlineReader
  numbering: { last: number }
}

function takeMate(tally: TallyBlock, pending: ResearchBlock[]): TallyBlock | null {
  if (tally.side === 'unico') return null

  const mateIndex = pending.findIndex((block) => block.kind !== 'warning')
  const mate = pending[mateIndex]
  if (mate?.kind !== 'tally' || mate.side === 'unico' || mate.side === tally.side) return null

  pending.splice(mateIndex, 1)

  return mate
}

function buildListItem(block: Extract<ResearchBlock, { kind: 'list' }>, payload: GroupPayload): GroupItem {
  const { inline, isSynthesis } = payload

  if (!block.ordered || !isFindingsGroup(payload.group)) {
    return { kind: 'list', ordered: block.ordered, items: block.items.map(inline) }
  }

  const numbering = isSynthesis ? payload.numbering : { last: 0 }
  const findings = block.items.map((item) => buildFinding({ item, number: ++numbering.last, isSynthesis, inline }))

  return { kind: isSynthesis ? 'synthesis-findings' : 'findings', findings }
}

export function groupPartBlocks(payload: GroupPayload): Segment[] {
  const { inline, isSynthesis, numbering } = payload
  const pending = [...payload.group.blocks]
  const items: GroupItem[] = []

  for (let block = pending.shift(); block; block = pending.shift()) {
    if (block.kind === 'analysis') {
      const card = buildAnalysisCard({ block, number: ++numbering.last, isSynthesis, inline })
      const previous = items.at(-1)

      if (previous?.kind === 'analyses') previous.cards.push(card)
      else items.push({ kind: 'analyses', cards: [card] })
    } else if (block.kind === 'tally') {
      const mate = takeMate(block, pending)

      if (mate) {
        const ordered = block.side === 'brasil' ? [block, mate] : [mate, block]
        items.push({ kind: 'pair', tallies: ordered.map((tally) => buildTallyView(tally, inline)) })
      } else {
        items.push({ kind: 'tally', tally: buildTallyView(block, inline) })
      }
    } else if (block.kind === 'table') {
      const visibleColumns = block.visibleColumns
      const isFolded = visibleColumns !== null && visibleColumns < block.head.length

      items.push({
        kind: 'table',
        table: {
          head: block.head.map(inline),
          rows: block.rows.map((row) => row.map(inline)),
          visibleColumns: isFolded ? visibleColumns : null,
        },
      })
    } else if (block.kind === 'list') {
      items.push(buildListItem(block, payload))
    } else {
      items.push({ kind: block.kind, text: inline(block.text) })
    }
  }

  return assembleSegments(items)
}
