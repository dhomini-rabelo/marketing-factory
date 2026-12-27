import type { XCompetitor } from '@/api/models/x'
import { XEventKind } from '@/api/models/x-competitor'
import { XMomentEvidence } from '@/pages/x/components/chapters/moments/x-moment-evidence'
import { XDetails } from '@/pages/x/components/common/x-details'
import { formatXDate } from '@/pages/x/utils/format-x-date'
import { listXMoments, X_EVENT_KIND_LABELS } from '@/pages/x/utils/x-moments'

type XMomentsTimelineProps = {
  competitors: XCompetitor[]
}

export function XMomentsTimeline({ competitors }: XMomentsTimelineProps) {
  return (
    <ol aria-label="Linha do tempo" className="rounded-2 bg-card shadow-1">
      {listXMoments(competitors).map((moment) => {
        const { competitor, event } = moment

        return (
          <li
            key={`${competitor.name} ${event.id}`}
            className="border-t border-line [overflow-wrap:anywhere] first:border-t-0"
          >
            <XDetails
              summary={
                <span className="inline-grid w-[calc(100%-1.5rem)] gap-0.5 align-top">
                  <span className="text-xs text-ink-2">
                    {formatXDate(event.date)} · {competitor.name} ·{' '}
                    {X_EVENT_KIND_LABELS[event.kind]}
                  </span>
                  <span className="font-semibold">{event.title}</span>
                  {event.kind === XEventKind.INCIDENT && (
                    <span className="text-xs text-attention">
                      Relato de quem publicou, não fato confirmado.
                    </span>
                  )}
                </span>
              }
            >
              <XMomentEvidence moment={moment} />
            </XDetails>
          </li>
        )
      })}
    </ol>
  )
}
