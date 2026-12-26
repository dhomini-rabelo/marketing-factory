import type { ReactElement } from 'react'
import { AnalysisCards } from '@/pages/reddit/components/blocks/analysis/analysis-cards'
import { CardSet } from '@/pages/reddit/components/blocks/card-set'
import { FindingsList } from '@/pages/reddit/components/blocks/findings/findings-list'
import { SynthesisFindings } from '@/pages/reddit/components/blocks/findings/synthesis-findings'
import { DataTable } from '@/pages/reddit/components/blocks/table/data-table'
import { TallyCard } from '@/pages/reddit/components/blocks/tally/tally-card'
import { TallyPair } from '@/pages/reddit/components/blocks/tally/tally-pair'
import { TextCard } from '@/pages/reddit/components/blocks/text/text-card'
import { WarningNote } from '@/pages/reddit/components/blocks/text/warning-note'
import type { Segment } from '@/pages/reddit/utils/research-view'

type SegmentBlockProps = {
  segment: Segment
}

export function SegmentBlock({ segment }: SegmentBlockProps): ReactElement {
  switch (segment.kind) {
    case 'prose':
      return <TextCard blocks={segment.blocks} />
    case 'warning':
      return <WarningNote text={segment.text} />
    case 'table':
      return <DataTable table={segment.table} intro={segment.intro} outro={segment.outro} />
    case 'tally':
      return <TallyCard tally={segment.tally} intro={segment.intro} outro={segment.outro} />
    case 'pair':
      return (
        <CardSet intro={segment.intro} outro={segment.outro}>
          <TallyPair tallies={segment.tallies} />
        </CardSet>
      )
    case 'analyses':
      return (
        <CardSet intro={segment.intro} outro={segment.outro}>
          <AnalysisCards cards={segment.cards} />
        </CardSet>
      )
    case 'synthesis-findings':
      return (
        <CardSet intro={segment.intro} outro={segment.outro}>
          <SynthesisFindings findings={segment.findings} />
        </CardSet>
      )
    case 'findings':
      return (
        <CardSet intro={segment.intro} outro={segment.outro}>
          <FindingsList findings={segment.findings} />
        </CardSet>
      )
  }
}
