import type { YoutubeResearch } from '@/api/models/youtube-research'
import { ChapterSection } from '@/layout/components/research/chapter-section'
import { TopicsContent } from '@/pages/youtube/components/chapters/topics/topics-content'
import { buildYoutubeResearchScope } from '@/pages/youtube/utils/youtube-research-scope'

export function TopicsChapter({ research }: { research: YoutubeResearch }) {
  if (!research.topics) return null

  return (
    <ChapterSection chapterId="topics" scope={buildYoutubeResearchScope(research.homeMarket)}>
      {research.topics.topics.length === 0 ? (
        <p className="text-[13px] text-ink-3">Nenhum tema nesta pesquisa.</p>
      ) : (
        <TopicsContent data={research.topics} />
      )}
    </ChapterSection>
  )
}
