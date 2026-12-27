import { TiktokChapterId } from '@/api/models/tiktok-round-data'
import { CompetitorsBrandPosts } from '@/pages/channel/tiktok/components/chapters/competitors/competitors-brand-posts'
import { CompetitorsWebDetails } from '@/pages/channel/tiktok/components/chapters/competitors/competitors-web-details'
import { CompetitorsWebParts } from '@/pages/channel/tiktok/components/chapters/competitors/competitors-web-parts'
import {
  BRAND_POSTS_CHAPTER,
  COMPETITOR_CHAPTER,
} from '@/pages/channel/tiktok/components/chapters/competitors/utils/competitor-parts'
import { ResearchSection } from '@/pages/channel/tiktok/components/research-section'
import { ChapterOpening } from '@/pages/channel/tiktok/components/shared/chapter-opening'
import { CompetitorsLoadWarning } from '@/pages/channel/tiktok/components/shared/competitors-load-warning'
import { useTiktokRound } from '@/pages/channel/tiktok/contexts/tiktok-round-context'
import { readTiktokPages } from '@/pages/channel/tiktok/utils/brand-readings'

export function CompetitorsSection() {
  const { round, hasCompetitorsError } = useTiktokRound()
  const { opening } = round.data.competitors
  const study = readTiktokPages(round.data)
  const chapter = study ? BRAND_POSTS_CHAPTER : COMPETITOR_CHAPTER
  const openingCard = <ChapterOpening opening={opening} shortcuts={chapter.shortcuts} />
  const loadWarning = hasCompetitorsError && <CompetitorsLoadWarning />

  return (
    <ResearchSection
      id={TiktokChapterId.COMPETITORS}
      title="Concorrentes"
      note={chapter.note}
    >
      {study ? (
        <>
          {loadWarning}
          <CompetitorsBrandPosts study={study} />
          {openingCard}
          <CompetitorsWebDetails />
        </>
      ) : (
        <>
          {openingCard}
          {loadWarning}
          <CompetitorsWebParts />
        </>
      )}
    </ResearchSection>
  )
}
