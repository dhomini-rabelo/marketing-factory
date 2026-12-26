import { type XCompetitor, XStage, XStageStatus } from '@/api/models/x'
import { XDetails } from '@/pages/x/components/common/x-details'
import { XReason } from '@/pages/x/components/common/x-reason'
import { XMentionList } from '@/pages/x/components/competitor/mentions/x-mention-list'
import { XMentionSearches } from '@/pages/x/components/competitor/mentions/x-mention-searches'
import { XMentionSummary } from '@/pages/x/components/competitor/mentions/x-mention-summary'
import { hasXGap } from '@/pages/x/utils/x-missing-reason'

type XMentionsSectionProps = {
  competitor: XCompetitor
}

export function XMentionsSection({ competitor }: XMentionsSectionProps) {
  const { name, mentions, mentionSearches: searches, limits } = competitor
  const stage = competitor.stages[XStage.MENTIONS]
  const hasMentions = mentions.length > 0
  const hasGap = hasXGap('mentions', stage, limits)
  const isUnsearched = stage === XStageStatus.NOT_STARTED || searches.length === 0
  const isReasonShown = hasGap || (!hasMentions && isUnsearched)

  return (
    <section aria-label="O que dizem fora da conta" className="grid gap-3">
      <h3 className="text-base font-bold">O que dizem fora da conta</h3>
      {isReasonShown && <XReason field="mentions" stage={stage} limits={limits} />}
      {!hasMentions && !isReasonShown && <p>Ninguém citou a marca nas buscas feitas</p>}
      {!hasMentions && searches.length > 0 && <XMentionSearches searches={searches} />}
      {hasMentions && (
        <>
          <XMentionSummary competitorName={name} mentions={mentions} />
          <XMentionList competitor={competitor} />
          {searches.length > 0 && (
            <div className="rounded-2 bg-card shadow-1">
              <XDetails summary={`Buscas feitas (${searches.length})`}>
                <XMentionSearches searches={searches} />
              </XDetails>
            </div>
          )}
        </>
      )}
    </section>
  )
}
