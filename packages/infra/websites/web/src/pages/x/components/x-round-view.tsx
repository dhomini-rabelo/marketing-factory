import { ResearchDocument } from '@/layout/components/research/research-document'
import type { XRoundSummary } from '@/api/models/x'
import { XBanners } from '@/pages/x/components/banners/x-banners'
import { XCategoryChapter } from '@/pages/x/components/chapters/category/x-category-chapter'
import { XCompaniesChapter } from '@/pages/x/components/chapters/companies/x-companies-chapter'
import { XCreatorsChapter } from '@/pages/x/components/chapters/creators/x-creators-chapter'
import { XGapsChapter } from '@/pages/x/components/chapters/gaps/x-gaps-chapter'
import { XMentionsChapter } from '@/pages/x/components/chapters/mentions/x-mentions-chapter'
import { XMomentsChapter } from '@/pages/x/components/chapters/moments/x-moments-chapter'
import { XOverviewChapter } from '@/pages/x/components/chapters/overview/x-overview-chapter'
import { XPeopleChapter } from '@/pages/x/components/chapters/people/x-people-chapter'
import { XPostsChapter } from '@/pages/x/components/chapters/posts/x-posts-chapter'
import { XBarContent } from '@/pages/x/components/header/x-bar-content'
import { XHeader } from '@/pages/x/components/header/x-header'
import { useXRound } from '@/pages/x/contexts/x-round-context'
import { X_CHAPTERS } from '@/pages/x/utils/x-chapters'
import { getXBanner, XBannerKind } from '@/pages/x/utils/x-round-state'

type XRoundViewProps = {
  rounds: XRoundSummary[]
}

export function XRoundView({ rounds }: XRoundViewProps) {
  const { round } = useXRound()
  const bannerKind = getXBanner(round, rounds)?.kind
  const isWaitingForPilot =
    bannerKind === XBannerKind.PILOT_ONLY || bannerKind === XBannerKind.PILOT_RUNNING

  return (
    <>
      <XHeader rounds={rounds} />
      <XBanners rounds={rounds} />
      <div className="mt-4">
        <ResearchDocument
          chapters={Object.values(X_CHAPTERS)}
          barContent={<XBarContent rounds={rounds} />}
        >
          <XOverviewChapter />
          <XMentionsChapter />
          <XPeopleChapter />
          <XPostsChapter />
          <XCategoryChapter />
          <XMomentsChapter />
          <XCreatorsChapter isWaitingForPilot={isWaitingForPilot} />
          <XGapsChapter />
          <XCompaniesChapter isWaitingForPilot={isWaitingForPilot} />
        </ResearchDocument>
      </div>
    </>
  )
}
