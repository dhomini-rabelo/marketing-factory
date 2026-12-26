import type { YoutubeResearch } from '@/api/models/youtube-research'
import { BrandStatementsExplorer } from '@/pages/youtube/components/chapters/competitors/brand-statements-explorer'
import { BrazilTable } from '@/pages/youtube/components/chapters/competitors/brazil-table'
import { CommentExplorer } from '@/pages/youtube/components/chapters/competitors/comment-explorer'
import { ChannelNumbersTable } from '@/pages/youtube/components/chapters/competitors/channel-numbers-table'
import { CompetitorAccordion } from '@/pages/youtube/components/chapters/competitors/competitor-accordion'
import { COMPETITORS_PARTS } from '@/pages/youtube/components/chapters/competitors/competitors-parts'
import { MentionNumbersTable } from '@/pages/youtube/components/chapters/competitors/mention-numbers-table'
import { OtherBrandsTable } from '@/pages/youtube/components/chapters/competitors/other-brands-table'
import { ProfileTable } from '@/pages/youtube/components/chapters/competitors/profile-table'
import { PromiseMap } from '@/pages/youtube/components/chapters/competitors/promise-map'
import { ChapterOpening } from '@/layout/components/research/chapter-opening'
import { ChapterPart } from '@/layout/components/research/chapter-part'
import { ChapterSection } from '@/layout/components/research/chapter-section'
import { FindingPair } from '@/layout/components/research/finding-pair'
import { OPEN_ROW_NOTE } from '@/layout/utils/research/research-labels'
import { YOUTUBE_RESEARCH_SCOPE } from '@/pages/youtube/utils/youtube-research-scope'

export function CompetitorsChapter({ research }: { research: YoutubeResearch }) {
  const chapter = research.chapters.competitors
  const criticisms = chapter.criticisms.map((criticism) => ({ ...criticism, tag: criticism.brands.join(', ') }))

  return (
    <ChapterSection chapterId="competitors" scope={YOUTUBE_RESEARCH_SCOPE}>
      <ChapterOpening opening={chapter.opening} parts={Object.values(COMPETITORS_PARTS)} />
      <ChapterPart id={COMPETITORS_PARTS.positions.id} title={COMPETITORS_PARTS.positions.label} note="abra a linha para ver o detalhe">
        <ProfileTable profiles={chapter.profiles} />
      </ChapterPart>
      <ChapterPart id={COMPETITORS_PARTS.promises.id} title={COMPETITORS_PARTS.promises.label} note="abra “fonte” para ver de onde vem cada promessa">
        <PromiseMap promises={chapter.promises} />
      </ChapterPart>
      <ChapterPart id={COMPETITORS_PARTS.numbers.id} title={COMPETITORS_PARTS.numbers.label}>
        <ChannelNumbersTable competitors={research.competitors} />
        <MentionNumbersTable competitors={research.competitors} />
      </ChapterPart>
      <ChapterPart id={COMPETITORS_PARTS.details.id} title={COMPETITORS_PARTS.details.label}>
        <CompetitorAccordion research={research} />
      </ChapterPart>
      <ChapterPart id={COMPETITORS_PARTS.brazil.id} title={COMPETITORS_PARTS.brazil.label} note={OPEN_ROW_NOTE}>
        <BrazilTable brands={chapter.brazil} />
      </ChapterPart>
      <ChapterPart id={COMPETITORS_PARTS.criticisms.id} title={COMPETITORS_PARTS.criticisms.label}>
        <FindingPair findings={criticisms} />
        <BrandStatementsExplorer research={research} />
      </ChapterPart>
      <ChapterPart id={COMPETITORS_PARTS.comments.id} title={COMPETITORS_PARTS.comments.label}>
        <CommentExplorer research={research} />
      </ChapterPart>
      <ChapterPart id={COMPETITORS_PARTS.ownChannel.id} title={COMPETITORS_PARTS.ownChannel.label}>
        <FindingPair findings={chapter.ownChannelUse} />
      </ChapterPart>
      <ChapterPart id={COMPETITORS_PARTS.otherBrands.id} title={COMPETITORS_PARTS.otherBrands.label} note={OPEN_ROW_NOTE}>
        <OtherBrandsTable brands={chapter.otherBrands} />
      </ChapterPart>
    </ChapterSection>
  )
}
