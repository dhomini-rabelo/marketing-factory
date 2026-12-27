import type { XCompetitor } from '@/api/models/x'
import { XProfileStatus } from '@/api/models/x-competitor'
import { XCompanyPart } from '@/pages/x/components/chapters/companies/x-company-part'
import { buildXCompanyPartLabels } from '@/pages/x/components/chapters/companies/x-company-part-labels'
import { XCompanySearches } from '@/pages/x/components/chapters/companies/x-company-searches'
import { XMentionsBlocks } from '@/pages/x/components/chapters/mentions/x-mentions-blocks'
import { XMomentsBlocks } from '@/pages/x/components/chapters/moments/x-moments-blocks'
import { XPostsBlocks } from '@/pages/x/components/chapters/posts/x-posts-blocks'
import { XAllPostsSection } from '@/pages/x/components/competitor/all-posts/x-all-posts-section'
import { XLimitsSection } from '@/pages/x/components/competitor/limits/x-limits-section'
import { XMissingList } from '@/pages/x/components/competitor/limits/x-missing-list'
import { XPeopleSection } from '@/pages/x/components/competitor/people/x-people-section'
import { XKeyNumbers } from '@/pages/x/components/competitor/summary/x-key-numbers'
import { XNoAccount } from '@/pages/x/components/competitor/summary/x-no-account'
import { XSummarySection } from '@/pages/x/components/competitor/summary/x-summary-section'
import { hasXPeople } from '@/pages/x/utils/x-people'

type XCompanyReadingProps = {
  competitor: XCompetitor
}

function hasSearchRecord(competitor: XCompetitor): boolean {
  const { mentionSearches, brandReplySearch, representativeSearch, limits } = competitor

  return (
    mentionSearches.length > 0 ||
    brandReplySearch !== null ||
    representativeSearch.queries.length > 0 ||
    representativeSearch.profilesOpened > 0 ||
    limits.missing.length > 0
  )
}

export function XCompanyReading({ competitor }: XCompanyReadingProps) {
  const { name } = competitor
  const hasAccount = competitor.profile.status === XProfileStatus.FOUND
  const labels = buildXCompanyPartLabels(competitor)

  return (
    <>
      {hasAccount ? (
        <XSummarySection competitor={competitor}>
          <XKeyNumbers competitor={competitor} />
        </XSummarySection>
      ) : (
        <XNoAccount competitor={competitor} />
      )}
      <XCompanyPart partId="mentions" label={labels.mentions} companyName={name}>
        <XMentionsBlocks competitors={[competitor]} />
      </XCompanyPart>
      {(hasAccount || hasXPeople(competitor)) && (
        <XCompanyPart partId="people" label={labels.people} companyName={name}>
          <XPeopleSection competitor={competitor} />
        </XCompanyPart>
      )}
      {hasAccount && (
        <XCompanyPart partId="published" label="O que publica" companyName={name}>
          <XPostsBlocks competitors={[competitor]} />
        </XCompanyPart>
      )}
      {(hasAccount || competitor.events.length > 0) && (
        <XCompanyPart partId="moments" label={labels.moments} companyName={name}>
          <XMomentsBlocks competitors={[competitor]} />
        </XCompanyPart>
      )}
      {hasAccount && (
        <XCompanyPart partId="all-posts" label={labels.allPosts} companyName={name}>
          <XAllPostsSection competitor={competitor} />
        </XCompanyPart>
      )}
      {(hasAccount || hasSearchRecord(competitor)) && (
        <XCompanyPart partId="searches" label="Buscas e limites" companyName={name}>
          <XCompanySearches competitor={competitor} />
          {hasAccount ? (
            <XLimitsSection competitor={competitor} />
          ) : (
            <XMissingList competitor={competitor} />
          )}
        </XCompanyPart>
      )}
    </>
  )
}
