import { XStageStatus } from '@/api/models/x'
import { XReason } from '@/pages/x/components/common/x-reason'
import { XAudienceMatrix } from '@/pages/x/components/overview/x-audience-matrix'
import { XOverviewSection } from '@/pages/x/components/overview/x-overview-section'
import { useXRound } from '@/pages/x/contexts/x-round-context'
import { X_LOAD_FAILED } from '@/pages/x/utils/format-x-number'
import {
  describeXSignalCount,
  listXAudienceColumns,
  listXAudienceRows,
} from '@/pages/x/utils/x-audience'

export function XAudience() {
  const { round, indicators } = useXRound()
  const columns = listXAudienceColumns(round)
  const rows = listXAudienceRows(round.signalTopics, indicators?.indicators ?? [])
  const hasCollected = columns.some((column) => column.signalsCount !== null)
  const topRow = hasCollected ? rows[0] : undefined
  const savedCount = columns.reduce((total, column) => total + (column.signalsCount ?? 0), 0)

  return (
    <XOverviewSection
      title="O que o público diz de cada um"
      note={
        topRow && `${describeXSignalCount(savedCount)} · clique num número para ler as frases`
      }
      lead={
        topRow &&
        `${topRow.topic} é o assunto mais frequente: ${describeXSignalCount(topRow.total)}.`
      }
    >
      {!indicators && <p className="text-ink-2">{X_LOAD_FAILED}</p>}
      {indicators && !hasCollected && (
        <XReason field="signals" stage={XStageStatus.NOT_STARTED} />
      )}
      {indicators && hasCollected && !topRow && <XReason field="signals" />}
      {topRow && <XAudienceMatrix rows={rows} columns={columns} />}
    </XOverviewSection>
  )
}
