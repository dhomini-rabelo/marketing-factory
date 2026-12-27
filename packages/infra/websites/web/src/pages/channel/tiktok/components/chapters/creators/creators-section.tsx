import { TiktokChapterId } from '@/api/models/tiktok-round-data'
import { CreatorsBackground } from '@/pages/channel/tiktok/components/chapters/creators/creators-background'
import { CreatorsUgc } from '@/pages/channel/tiktok/components/chapters/creators/creators-ugc'
import { CreatorsWebParts } from '@/pages/channel/tiktok/components/chapters/creators/creators-web-parts'
import {
  BRAND_UGC_CHAPTER,
  CREATORS_CHAPTER,
} from '@/pages/channel/tiktok/components/chapters/creators/utils/creator-parts'
import { ResearchSection } from '@/pages/channel/tiktok/components/research-section'
import { ChapterOpening } from '@/pages/channel/tiktok/components/shared/chapter-opening'
import { CompetitorsLoadWarning } from '@/pages/channel/tiktok/components/shared/competitors-load-warning'
import { useTiktokRound } from '@/pages/channel/tiktok/contexts/tiktok-round-context'
import { readTiktokPages } from '@/pages/channel/tiktok/utils/brand-readings'

export function CreatorsSection() {
  const { round, hasCompetitorsError } = useTiktokRound()
  const study = readTiktokPages(round.data)
  const chapter = study ? BRAND_UGC_CHAPTER : CREATORS_CHAPTER

  return (
    <ResearchSection id={TiktokChapterId.CREATORS} title="Criadores" note={chapter.note}>
      <ChapterOpening opening={round.data.creators.opening} shortcuts={chapter.shortcuts} />
      {study ? (
        <>
          {hasCompetitorsError && <CompetitorsLoadWarning />}
          <CreatorsUgc study={study} />
          <CreatorsBackground />
        </>
      ) : (
        <CreatorsWebParts />
      )}
    </ResearchSection>
  )
}
