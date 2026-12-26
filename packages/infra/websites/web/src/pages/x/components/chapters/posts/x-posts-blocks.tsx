import { type XCompetitor, XStageStatus } from '@/api/models/x'
import { XProfileStatus } from '@/api/models/x-competitor'
import { XCompanyGroup } from '@/pages/x/components/chapters/x-company-group'
import { XPartState } from '@/pages/x/components/common/x-part-state'
import { XAudienceSection } from '@/pages/x/components/competitor/audience/x-audience-section'
import { XPerformanceSection } from '@/pages/x/components/competitor/performance/x-performance-section'
import { XPositioningSection } from '@/pages/x/components/competitor/positioning/x-positioning-section'
import { XPostsSection } from '@/pages/x/components/competitor/posts/x-posts-section'

type XPostsBlocksProps = {
  competitors: XCompetitor[]
}

export function XPostsBlocks({ competitors }: XPostsBlocksProps) {
  const withAccount = competitors.filter(
    (competitor) => competitor.profile.status === XProfileStatus.FOUND,
  )

  if (withAccount.length === 0) {
    return (
      <XPartState
        what="o que as contas oficiais publicam"
        stage={XStageStatus.NOT_STARTED}
        hasData={false}
      >
        {null}
      </XPartState>
    )
  }

  return withAccount.map((competitor) => (
    <XCompanyGroup key={competitor.name} name={competitor.name}>
      <XPositioningSection competitor={competitor} />
      <XPerformanceSection competitor={competitor} />
      <XPostsSection competitor={competitor} />
      <XAudienceSection competitor={competitor} />
    </XCompanyGroup>
  ))
}
