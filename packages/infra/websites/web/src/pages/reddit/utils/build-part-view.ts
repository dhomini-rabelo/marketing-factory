import { groupPartBlocks } from '@/pages/reddit/utils/group-part-blocks'
import { parseInlineText } from '@/pages/reddit/utils/parse-inline-text'
import type { ResearchGroup, ResearchPart } from '@/pages/reddit/utils/research-blocks'
import { isOpenQuestionsGroup } from '@/pages/reddit/utils/research-contract'
import type { PartView } from '@/pages/reddit/utils/research-view'

type PartViewOptions = {
  isSynthesis: boolean
  knownSlugs: ReadonlySet<string>
}

export function countAnalyses(part: ResearchPart): number {
  return part.groups.flatMap((group) => group.blocks).filter((block) => block.kind === 'analysis').length
}

export function countOpenQuestions(group: ResearchGroup): number {
  return group.blocks.reduce((total, block) => {
    if (block.kind === 'table' || block.kind === 'tally') return total + block.rows.length
    if (block.kind === 'list') return total + block.items.length

    return total + 1
  }, 0)
}

export function buildPartView(part: ResearchPart, options: PartViewOptions): PartView {
  const inline = (source: string) => parseInlineText(source, options.knownSlugs)
  const numbering = { last: 0 }
  const filledGroups = part.groups.filter((group) => group.title !== null || group.blocks.length > 0)

  return {
    title: inline(part.title),
    lead: inline(part.lead),
    analysisCount: countAnalyses(part),
    groups: filledGroups.map((group) => {
      if (isOpenQuestionsGroup(group)) return { kind: 'open-questions', count: countOpenQuestions(group) }

      return {
        kind: 'content',
        title: group.title === null ? null : inline(group.title),
        segments: groupPartBlocks({ group, isSynthesis: options.isSynthesis, inline, numbering }),
      }
    }),
  }
}
