import { type XCompetitor, XStageStatus } from '@/api/models/x'
import { XCompanyGroup } from '@/pages/x/components/chapters/x-company-group'
import { XPartState } from '@/pages/x/components/common/x-part-state'
import { XMentionsSection } from '@/pages/x/components/competitor/mentions/x-mentions-section'

type XMentionsBlocksProps = {
  competitors: XCompetitor[]
}

export function XMentionsBlocks({ competitors }: XMentionsBlocksProps) {
  if (competitors.length === 0) {
    return (
      <XPartState
        what="o que falam de cada empresa"
        stage={XStageStatus.NOT_STARTED}
        hasData={false}
      >
        {null}
      </XPartState>
    )
  }

  return competitors.map((competitor) => (
    <XCompanyGroup key={competitor.name} name={competitor.name}>
      <XMentionsSection competitor={competitor} />
    </XCompanyGroup>
  ))
}
