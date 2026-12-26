import type { HomeMarket, MarketChapterId, MarketCompetitorsChapter } from '@/api/models/market-research'
import { ChapterOpening } from '@/layout/components/research/chapter-opening'
import { ChapterPart } from '@/layout/components/research/chapter-part'
import { ChapterSection } from '@/layout/components/research/chapter-section'
import { FindingPair } from '@/layout/components/research/finding-pair'
import { OPEN_ROW_NOTE } from '@/layout/utils/research/research-labels'
import type { ResearchScope } from '@/layout/utils/research/research-scope'
import { HomePresenceTable } from '@/pages/project-home/components/chapters/competitors/home-presence-table'
import { OtherBrandsTable } from '@/pages/project-home/components/chapters/competitors/other-brands-table'
import { ProfileTable } from '@/pages/project-home/components/chapters/competitors/profile-table'
import { PromiseMap } from '@/pages/project-home/components/chapters/competitors/promise-map'
import { buildCompetitorsParts } from '@/pages/project-home/utils/build-competitors-parts'

type CompetitorsChapterProps = {
  chapter: MarketCompetitorsChapter
  scope: ResearchScope<MarketChapterId>
  homeMarket: HomeMarket
}

export function CompetitorsChapter({ chapter, scope, homeMarket }: CompetitorsChapterProps) {
  const parts = buildCompetitorsParts(homeMarket)
  const criticisms = chapter.criticisms.map((criticism) => ({ ...criticism, tag: criticism.brands.join(', ') }))

  return (
    <ChapterSection chapterId="competitors" scope={scope}>
      <ChapterOpening opening={chapter.opening} parts={Object.values(parts)} />
      <ChapterPart id={parts.positions.id} title={parts.positions.label} note="abra a linha para ver o detalhe">
        <ProfileTable profiles={chapter.profiles} />
      </ChapterPart>
      <ChapterPart id={parts.promises.id} title={parts.promises.label} note="abra “fonte” para ver de onde vem cada promessa">
        <PromiseMap promises={chapter.promises} />
      </ChapterPart>
      <ChapterPart id={parts.presence.id} title={parts.presence.label} note={OPEN_ROW_NOTE}>
        <HomePresenceTable brands={chapter.homePresence} homeMarket={homeMarket} />
      </ChapterPart>
      <ChapterPart id={parts.criticisms.id} title={parts.criticisms.label}>
        <FindingPair findings={criticisms} />
      </ChapterPart>
      <ChapterPart id={parts.otherBrands.id} title={parts.otherBrands.label} note={OPEN_ROW_NOTE}>
        <OtherBrandsTable brands={chapter.otherBrands} />
      </ChapterPart>
    </ChapterSection>
  )
}
