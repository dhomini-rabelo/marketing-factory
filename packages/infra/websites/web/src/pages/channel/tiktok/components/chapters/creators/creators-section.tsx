import { TiktokChapterId } from '@/api/models/tiktok-round-data'
import { CreatorsBackground } from '@/pages/channel/tiktok/components/chapters/creators/creators-background'
import { CreatorsFrequency } from '@/pages/channel/tiktok/components/chapters/creators/creators-frequency'
import { CreatorsPace } from '@/pages/channel/tiktok/components/chapters/creators/creators-pace'
import { CreatorsRepeat } from '@/pages/channel/tiktok/components/chapters/creators/creators-repeat'
import { CreatorsToolParts } from '@/pages/channel/tiktok/components/chapters/creators/creators-tool-parts'
import { CreatorsUgc } from '@/pages/channel/tiktok/components/chapters/creators/creators-ugc'
import { CreatorsWebParts } from '@/pages/channel/tiktok/components/chapters/creators/creators-web-parts'
import {
  CREATORS_CHAPTER,
  describeBrandUgcChapter,
} from '@/pages/channel/tiktok/components/chapters/creators/utils/creator-parts'
import { ResearchSection } from '@/pages/channel/tiktok/components/research-section'
import { ChapterOpening } from '@/pages/channel/tiktok/components/shared/chapter-opening'
import { CompetitorsLoadWarning } from '@/pages/channel/tiktok/components/shared/competitors-load-warning'
import { useTiktokRound } from '@/pages/channel/tiktok/contexts/tiktok-round-context'
import { listBrandReadings, readTiktokPages } from '@/pages/channel/tiktok/utils/brand-readings'
import { listBrandUgc } from '@/pages/channel/tiktok/utils/brand-ugc'
import { buildUgcCalendar } from '@/pages/channel/tiktok/utils/ugc-months'

export function CreatorsSection() {
  const { round, competitors, hasCompetitorsError } = useTiktokRound()
  const study = readTiktokPages(round.data)
  const brands = study ? listBrandUgc(study, listBrandReadings(study, competitors)) : null
  const chapter = brands
    ? describeBrandUgcChapter(buildUgcCalendar(brands) !== null)
    : CREATORS_CHAPTER

  return (
    <ResearchSection id={TiktokChapterId.CREATORS} title="Criadores" note={chapter.note}>
      <ChapterOpening opening={round.data.creators.opening} shortcuts={chapter.shortcuts} />
      {brands ? (
        <>
          {hasCompetitorsError && <CompetitorsLoadWarning />}
          <CreatorsUgc brands={brands} />
          <CreatorsFrequency brands={brands} />
          <CreatorsRepeat brands={brands} />
          <CreatorsPace />
          <CreatorsBackground />
        </>
      ) : (
        <>
          <CreatorsWebParts />
          <CreatorsToolParts />
        </>
      )}
    </ResearchSection>
  )
}
