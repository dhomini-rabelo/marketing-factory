import { type XCompetitor, XStage, XStageStatus } from '@/api/models/x'
import { XMentionsByMonth } from '@/pages/x/components/chapters/moments/x-mentions-by-month'
import { XMomentsTimeline } from '@/pages/x/components/chapters/moments/x-moments-timeline'
import { XPartState } from '@/pages/x/components/common/x-part-state'
import { useXRound } from '@/pages/x/contexts/x-round-context'

type XMomentsBlocksProps = {
  competitors?: XCompetitor[]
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
  const wasChecked = shown.every(
    (competitor) => competitor.stages[XStage.REPUTATION] === XStageStatus.DONE,
  )

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-6">
      <section className="grid grid-cols-[minmax(0,1fr)] gap-2">
        <h3 className="font-brand text-[18px] font-extrabold">Linha do tempo</h3>
        {hasEvents && <XMomentsTimeline competitors={shown} />}
        {!hasEvents && wasChecked && (
          <XPartState
            what="acontecimentos que mexeram na conversa"
            stage={XStageStatus.DONE}
            hasData={false}
          >
            {null}
          </XPartState>
        )}
        {!hasEvents && !wasChecked && (
          <p className="text-[13px] text-ink-2">
            Nenhum momento montado ainda. Eles entram na etapa de reputação.
          </p>
        )}
      </section>
      <XMentionsByMonth competitors={shown} />
    </div>
  )
}
