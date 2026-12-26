import { CARD_CLASS } from '@/pages/reddit/components/blocks/card-class-names'
import { TallyGaps } from '@/pages/reddit/components/blocks/tally/tally-gaps'
import { TallyList } from '@/pages/reddit/components/blocks/tally/tally-list'
import { ProseBlocks } from '@/pages/reddit/components/blocks/text/prose-blocks'
import { cn } from '@/layout/utils/styles'
import type { ProseBlock, TallyView } from '@/pages/reddit/utils/research-view'

type TallyCardProps = {
  tally: TallyView
  intro?: ProseBlock[]
  outro?: ProseBlock[]
}

export function TallyCard({ tally, intro = [], outro = [] }: TallyCardProps) {
  return (
    <div data-side={tally.side} className={cn(CARD_CLASS, 'grid grid-cols-1 content-start gap-2')}>
      <ProseBlocks blocks={intro} className="border-b border-line pb-2.5" />
      {tally.label && (
        <p className="justify-self-start rounded-full bg-ink px-2.5 py-0.5 text-[11.5px] font-bold text-card">{tally.label}</p>
      )}
      <TallyList rows={tally.rows} />
      {tally.hiddenRows.length > 0 && (
        <details>
          <summary className="cursor-pointer py-0.5 text-[11.5px] font-semibold text-brand">
            ver mais {tally.hiddenRows.length}
          </summary>
          <div className="mt-1">
            <TallyList rows={tally.hiddenRows} />
          </div>
        </details>
      )}
      <TallyList rows={tally.apartRows} />
      <TallyGaps gaps={tally.gaps} />
      <ProseBlocks blocks={outro} className="border-t border-line pt-2.5" />
    </div>
  )
}
