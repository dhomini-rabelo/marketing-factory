import { XStage, XStageStatus, type XCompetitor } from '@/api/models/x'
import { XPartState } from '@/pages/x/components/common/x-part-state'
import { XReason } from '@/pages/x/components/common/x-reason'
import { describeXFailedSearches } from '@/pages/x/utils/x-chapter-gaps'
import { hasXGap } from '@/pages/x/utils/x-missing-reason'

type XMentionCompanyStateProps = {
  competitor: XCompetitor
}

export function XMentionCompanyState({ competitor }: XMentionCompanyStateProps) {
  const { name, mentions, mentionSearches, limits } = competitor
  const stage = competitor.stages[XStage.MENTIONS]
  const failedSearches = describeXFailedSearches(mentionSearches)
  const hasMentions = mentions.length > 0
  const hasGap = hasXGap('mentions', stage, limits)

  if (hasMentions && !failedSearches && stage !== XStageStatus.INTERRUPTED) {
    return null
  }

  return (
    <div role="group" aria-label={name} className="grid gap-1">
      <p className="text-[13px] font-bold">{name}</p>
      <XPartState
        what={`menções a ${name}`}
        stage={stage}
        hasData={hasMentions}
        searchFailureText={failedSearches}
        footnote={hasGap && <XReason field="mentions" stage={stage} limits={limits} />}
      >
        {null}
      </XPartState>
    </div>
  )
}
