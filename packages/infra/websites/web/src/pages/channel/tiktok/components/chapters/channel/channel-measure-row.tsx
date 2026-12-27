import type { TiktokMeasure } from '@/api/models/tiktok-round-data'
import { ExpandableRow } from '@/pages/channel/tiktok/components/expandable-row'
import { WebEvidence } from '@/pages/channel/tiktok/components/shared/web-evidence'
import { NOT_INFORMED } from '@/pages/channel/tiktok/utils/round-values'

export function ChannelMeasureRow({ measure }: { measure: TiktokMeasure }) {
  const { topic, finding, sample, measuredBy, doesNotProve, evidence } = measure

  return (
    <ExpandableRow
      label={`Fonte de ${measuredBy} sobre ${topic}`}
      actionLabel="fonte"
      cells={[
        <span className="font-bold">{topic}</span>,
        <span className="leading-snug">{finding}</span>,
        sample ?? NOT_INFORMED,
        measuredBy,
        <span className="leading-snug text-attention">{doesNotProve}</span>,
      ]}
    >
      <div className="py-2">
        <WebEvidence evidence={evidence} />
      </div>
    </ExpandableRow>
  )
}
