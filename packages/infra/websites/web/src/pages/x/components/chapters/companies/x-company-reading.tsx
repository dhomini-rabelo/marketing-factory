import type { XCompetitor } from '@/api/models/x'
import { XProfileStatus } from '@/api/models/x-competitor'
import { XCompanyPart } from '@/pages/x/components/chapters/companies/x-company-part'
import { XMomentsBlocks } from '@/pages/x/components/chapters/moments/x-moments-blocks'
import { XAllPostsSection } from '@/pages/x/components/competitor/all-posts/x-all-posts-section'
import { XAudienceSection } from '@/pages/x/components/competitor/audience/x-audience-section'
import { XLimitsSection } from '@/pages/x/components/competitor/limits/x-limits-section'
import { XMentionSearches } from '@/pages/x/components/competitor/mentions/x-mention-searches'
import { XMentionsSection } from '@/pages/x/components/competitor/mentions/x-mentions-section'
import { XPeopleSection } from '@/pages/x/components/competitor/people/x-people-section'
import { XPerformanceSection } from '@/pages/x/components/competitor/performance/x-performance-section'
import { XPostsSection } from '@/pages/x/components/competitor/posts/x-posts-section'
import { XPositioningSection } from '@/pages/x/components/competitor/positioning/x-positioning-section'
import { XKeyNumbers } from '@/pages/x/components/competitor/summary/x-key-numbers'
import { XNoAccount } from '@/pages/x/components/competitor/summary/x-no-account'
import { XSummarySection } from '@/pages/x/components/competitor/summary/x-summary-section'
import { isXPeopleCounted } from '@/pages/x/utils/x-people'

type XCompanyReadingProps = {
  competitor: XCompetitor
}

export function XCompanyReading({ competitor }: XCompanyReadingProps) {
  const { name } = competitor
  const mentions = (
    <XCompanyPart
      partId="mentions"
      label={`O que falam (${competitor.mentions.length})`}
      companyName={name}
    >
      <XMentionsSection competitor={competitor} />
    </XCompanyPart>
  )

  if (competitor.profile.status !== XProfileStatus.FOUND) {
    return (
      <>
        <XNoAccount competitor={competitor} />
        {mentions}
      </>
    )
  }

  return (
    <>
      <XSummarySection competitor={competitor}>
        <XKeyNumbers competitor={competitor} />
      </XSummarySection>
      {mentions}
      <XCompanyPart
        partId="people"
        label={
          isXPeopleCounted(competitor)
            ? `Pessoas (${competitor.representatives.length})`
            : 'Pessoas'
        }
        companyName={name}
      >
        <XPeopleSection competitor={competitor} />
      </XCompanyPart>
      <XCompanyPart partId="published" label="O que publica" companyName={name}>
        <XPositioningSection competitor={competitor} />
        <XPerformanceSection competitor={competitor} />
        <XPostsSection competitor={competitor} />
        <XAudienceSection competitor={competitor} />
      </XCompanyPart>
      <XCompanyPart partId="moments" label="Momentos" companyName={name}>
        <XMomentsBlocks />
      </XCompanyPart>
      <XCompanyPart
        partId="all-posts"
        label={`Todos os posts (${competitor.posts.length})`}
        companyName={name}
      >
        <XAllPostsSection competitor={competitor} />
      </XCompanyPart>
      <XCompanyPart partId="searches" label="Buscas e limites" companyName={name}>
        <XLimitsSection competitor={competitor} />
        <XMentionSearches searches={competitor.mentionSearches} />
      </XCompanyPart>
    </>
  )
}
