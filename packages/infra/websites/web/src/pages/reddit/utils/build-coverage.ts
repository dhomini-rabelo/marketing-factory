import { countOpenQuestions } from '@/pages/reddit/utils/build-part-view'
import { groupPartBlocks } from '@/pages/reddit/utils/group-part-blocks'
import { parseInlineText } from '@/pages/reddit/utils/parse-inline-text'
import type { ResearchPart } from '@/pages/reddit/utils/research-blocks'
import { SIDE_LABELS, isEmptyCell, isGapRow, isOpenQuestionsGroup } from '@/pages/reddit/utils/research-contract'
import type { Coverage, InlineReader, MissingCount } from '@/pages/reddit/utils/research-view'

export type CoveragePart = {
  id: string
  name: string
  part: ResearchPart
}

function findMissingCounts(source: CoveragePart, inline: InlineReader): MissingCount[] {
  return source.part.groups
    .filter((group) => !isOpenQuestionsGroup(group))
    .flatMap((group) =>
      group.blocks.flatMap((block) => {
        if (block.kind !== 'tally') return []

        return block.rows.filter(isGapRow).map(([, count, quote]) => ({
          partId: source.id,
          partName: source.name,
          groupTitle: group.title === null ? null : inline(group.title),
          sideLabel: SIDE_LABELS[block.side],
          text: inline(isEmptyCell(quote) ? count : quote),
        }))
      }),
    )
}

export function buildCoverage(sources: CoveragePart[], knownSlugs: ReadonlySet<string>): Coverage {
  const inline = (text: string) => parseInlineText(text, knownSlugs)
  const openParts = sources.flatMap((source) =>
    source.part.groups.filter(isOpenQuestionsGroup).map((group) => ({
      partId: source.id,
      partName: source.name,
      count: countOpenQuestions(group),
      segments: groupPartBlocks({ group, isSynthesis: false, inline, numbering: { last: 0 } }),
    })),
  )

  return {
    total: openParts.reduce((total, openPart) => total + openPart.count, 0),
    openParts,
    missing: sources.flatMap((source) => findMissingCounts(source, inline)),
  }
}
