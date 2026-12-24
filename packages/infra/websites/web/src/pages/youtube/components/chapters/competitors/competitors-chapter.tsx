import type { YoutubeResearch } from '@/api/models/youtube-research'
import { BrandStatementsExplorer } from '@/pages/youtube/components/chapters/competitors/brand-statements-explorer'
import { BrazilTable } from '@/pages/youtube/components/chapters/competitors/brazil-table'
import { ChannelNumbersTable } from '@/pages/youtube/components/chapters/competitors/channel-numbers-table'
import { CompetitorAccordion } from '@/pages/youtube/components/chapters/competitors/competitor-accordion'
import { COMPETITORS_PARTS } from '@/pages/youtube/components/chapters/competitors/competitors-parts'
import { MentionNumbersTable } from '@/pages/youtube/components/chapters/competitors/mention-numbers-table'
import { OtherBrandsTable } from '@/pages/youtube/components/chapters/competitors/other-brands-table'
import { ProfileTable } from '@/pages/youtube/components/chapters/competitors/profile-table'
import { PromisesTable } from '@/pages/youtube/components/chapters/competitors/promises-table'
import { ChapterOpening } from '@/pages/youtube/components/study/chapter-opening'
import { ChapterPart } from '@/pages/youtube/components/study/chapter-part'
import { ChapterSection } from '@/pages/youtube/components/study/chapter-section'
import { FindingPair } from '@/pages/youtube/components/study/finding-pair'

export function CompetitorsChapter({ research }: { research: YoutubeResearch }) {
  const chapter = research.chapters.competitors
  const criticisms = chapter.criticisms.map((criticism) => ({ ...criticism, tag: criticism.brands.join(', ') }))

  return (
    <ChapterSection chapterId="competitors">
      <ChapterOpening opening={chapter.opening} parts={Object.values(COMPETITORS_PARTS)} />
      <ChapterPart id={COMPETITORS_PARTS.positions.id} title={COMPETITORS_PARTS.positions.label}>
        <ProfileTable profiles={chapter.profiles} />
      </ChapterPart>
      <ChapterPart id={COMPETITORS_PARTS.promises.id} title={COMPETITORS_PARTS.promises.label}>
        <PromisesTable promises={chapter.promises} />
      </ChapterPart>
      <ChapterPart id={COMPETITORS_PARTS.numbers.id} title={COMPETITORS_PARTS.numbers.label}>
        <ChannelNumbersTable competitors={research.competitors} />
        <MentionNumbersTable competitors={research.competitors} />
      </ChapterPart>
      <ChapterPart id={COMPETITORS_PARTS.details.id} title={COMPETITORS_PARTS.details.label}>
        <CompetitorAccordion research={research} />
      </ChapterPart>
      <ChapterPart id={COMPETITORS_PARTS.brazil.id} title={COMPETITORS_PARTS.brazil.label}>
        <BrazilTable brands={chapter.brazil} />
      </ChapterPart>
      <ChapterPart id={COMPETITORS_PARTS.criticisms.id} title={COMPETITORS_PARTS.criticisms.label}>
        <FindingPair findings={criticisms} />
        <BrandStatementsExplorer research={research} />
      </ChapterPart>
      <ChapterPart id={COMPETITORS_PARTS.ownChannel.id} title={COMPETITORS_PARTS.ownChannel.label}>
        <FindingPair findings={chapter.ownChannelUse} />
      </ChapterPart>
      <ChapterPart id={COMPETITORS_PARTS.otherBrands.id} title={COMPETITORS_PARTS.otherBrands.label}>
        <OtherBrandsTable brands={chapter.otherBrands} />
      </ChapterPart>
    </ChapterSection>
  )
}
