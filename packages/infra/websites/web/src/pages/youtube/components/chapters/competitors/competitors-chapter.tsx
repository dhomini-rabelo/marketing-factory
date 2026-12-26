import type { YoutubeResearch } from '@/api/models/youtube-research'
import { BrandStatementsExplorer } from '@/pages/youtube/components/chapters/competitors/brand-statements-explorer'
import { CommentExplorer } from '@/pages/youtube/components/chapters/competitors/comment-explorer'
import { ChannelNumbersTable } from '@/pages/youtube/components/chapters/competitors/channel-numbers-table'
import { CompetitorAccordion } from '@/pages/youtube/components/chapters/competitors/competitor-accordion'
import { COMPETITORS_PARTS } from '@/pages/youtube/components/chapters/competitors/competitors-parts'
import { MentionNumbersTable } from '@/pages/youtube/components/chapters/competitors/mention-numbers-table'
import { ChapterOpening } from '@/layout/components/research/chapter-opening'
import { ChapterPart } from '@/layout/components/research/chapter-part'
import { ChapterSection } from '@/layout/components/research/chapter-section'
import { FindingPair } from '@/layout/components/research/finding-pair'
import { buildYoutubeResearchScope } from '@/pages/youtube/utils/youtube-research-scope'

export function CompetitorsChapter({ research }: { research: YoutubeResearch }) {
  const chapter = research.chapters.competitors

  return (
    <ChapterSection chapterId="competitors" scope={buildYoutubeResearchScope(research.homeMarket)}>
      <ChapterOpening opening={chapter.opening} parts={Object.values(COMPETITORS_PARTS)} />
      <ChapterPart id={COMPETITORS_PARTS.numbers.id} title={COMPETITORS_PARTS.numbers.label}>
        <ChannelNumbersTable competitors={research.competitors} />
        <MentionNumbersTable competitors={research.competitors} />
      </ChapterPart>
      <ChapterPart id={COMPETITORS_PARTS.details.id} title={COMPETITORS_PARTS.details.label}>
        <CompetitorAccordion research={research} />
      </ChapterPart>
      <ChapterPart id={COMPETITORS_PARTS.statements.id} title={COMPETITORS_PARTS.statements.label}>
        <BrandStatementsExplorer research={research} />
      </ChapterPart>
      <ChapterPart id={COMPETITORS_PARTS.comments.id} title={COMPETITORS_PARTS.comments.label}>
        <CommentExplorer research={research} />
      </ChapterPart>
      <ChapterPart id={COMPETITORS_PARTS.ownChannel.id} title={COMPETITORS_PARTS.ownChannel.label}>
        <FindingPair findings={chapter.ownChannelUse} />
      </ChapterPart>
    </ChapterSection>
  )
}
