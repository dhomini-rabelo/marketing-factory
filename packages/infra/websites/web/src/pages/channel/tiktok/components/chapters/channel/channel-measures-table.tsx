import type { TiktokMeasure } from '@/api/models/tiktok-round-data'
import { ChannelMeasureRow } from '@/pages/channel/tiktok/components/chapters/channel/channel-measure-row'
import { ShowMoreButton } from '@/pages/channel/tiktok/components/shared/show-more-button'
import { SourceMark } from '@/pages/channel/tiktok/components/shared/source-mark'
import { WideTable } from '@/pages/channel/tiktok/components/shared/wide-table'
import { useCappedItems } from '@/pages/channel/tiktok/hooks/use-capped-items'
import { useTiktokRound } from '@/pages/channel/tiktok/contexts/tiktok-round-context'
import { describeWebAbsence } from '@/pages/channel/tiktok/utils/describe-web-absence'

const COLUMNS = [
  { label: 'Tema', width: 110 },
  { label: 'O que se mediu' },
  { label: 'Amostra', width: 160 },
  { label: 'Quem mediu', width: 130 },
  { label: 'O que não prova', width: 200 },
  { label: ' ', width: 62 },
]

export function ChannelMeasuresTable({ measures }: { measures: TiktokMeasure[] }) {
  const { round } = useTiktokRound()
  const absence = describeWebAbsence(round)
  const { state, actions } = useCappedItems(measures)

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-1.5 rounded-3 bg-card px-4 py-3 shadow-1">
      <p>
        <SourceMark kind="web" />
      </p>
      {measures.length === 0 && <p className="text-[13px] text-ink-2">{absence}</p>}
      <WideTable label="O que os estudos medem" columns={COLUMNS}>
        {state.visibleItems.map((measure, index) => (
          <ChannelMeasureRow key={`${measure.finding}-${index}`} measure={measure} />
        ))}
      </WideTable>
      <ShowMoreButton hiddenCount={state.hiddenCount} isExpanded={state.isExpanded} onClick={actions.toggle} />
    </div>
  )
}
