import { XStageStatus } from '@/api/models/x'
import { XReason } from '@/pages/x/components/common/x-reason'
import { XAudienceMatrix } from '@/pages/x/components/overview/x-audience-matrix'
import { XOverviewSection } from '@/pages/x/components/overview/x-overview-section'
import { useXRound } from '@/pages/x/contexts/x-round-context'
import {
  describeXReplyCount,
  listXAudienceColumns,
  listXAudienceRows,
} from '@/pages/x/utils/x-audience'

export function XAudience() {
  const { round } = useXRound()
  const columns = listXAudienceColumns(round)
  const rows = listXAudienceRows(round.signalTopics, columns)
  const hasCollected = columns.some((column) => column.replies !== null)
  const [topRow] = rows
  const replyCount = columns.reduce((total, column) => total + (column.replies?.length ?? 0), 0)

  return (
    <XOverviewSection
      title="O que o público diz de cada um"
      isTitleHidden
      note={topRow && `${describeXReplyCount(replyCount)} · clique num número para ler as frases`}
      lead={
        topRow &&
        `${topRow.topic} é o assunto mais frequente: ${describeXReplyCount(topRow.total)}.`
      }
    >
      {!hasCollected && <XReason field="signals" stage={XStageStatus.NOT_STARTED} isCard />}
      {hasCollected && !topRow && <XReason field="signals" isCard />}
      {topRow && <XAudienceMatrix rows={rows} columns={columns} />}
    </XOverviewSection>
  )
}
