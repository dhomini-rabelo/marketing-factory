import { type XCompetitor, XStage, XStageStatus } from '@/api/models/x'
import { XMentionsByMonth } from '@/pages/x/components/chapters/moments/x-mentions-by-month'
import { XMomentsTimeline } from '@/pages/x/components/chapters/moments/x-moments-timeline'
import { XPartState } from '@/pages/x/components/common/x-part-state'
import { useXRound } from '@/pages/x/contexts/x-round-context'

type XMomentsBlocksProps = {
  competitors?: XCompetitor[]
}

function getReputationStage(competitors: XCompetitor[]): XStageStatus {
  const statuses = competitors.map((competitor) => competitor.stages[XStage.REPUTATION])

  if (statuses.every((status) => status === XStageStatus.DONE)) {
    return XStageStatus.DONE
  }

  return statuses.includes(XStageStatus.INTERRUPTED)
    ? XStageStatus.INTERRUPTED
    : XStageStatus.NOT_STARTED
}

export function XMomentsBlocks({ competitors }: XMomentsBlocksProps) {
  const { round } = useXRound()
  const shown = competitors ?? round.competitors

  if (shown.length === 0) {
    return (
      <XPartState
        what="os acontecimentos que mexeram na conversa"
        stage={XStageStatus.NOT_STARTED}
        hasData={false}
      >
        {null}
      </XPartState>
    )
  }

  const hasEvents = shown.some((competitor) => competitor.events.length > 0)

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-6">
      <section className="grid grid-cols-[minmax(0,1fr)] gap-2">
        <h3 className="font-brand text-[18px] font-extrabold">Linha do tempo</h3>
        {hasEvents && <XMomentsTimeline competitors={shown} />}
        {!hasEvents && (
          <XPartState
            what="acontecimentos que mexeram na conversa"
            stage={getReputationStage(shown)}
            hasData={false}
          >
            {null}
          </XPartState>
        )}
      </section>
      <XMentionsByMonth competitors={shown} />
    </div>
  )
}
