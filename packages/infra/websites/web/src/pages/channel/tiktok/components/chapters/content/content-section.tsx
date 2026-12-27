import { TiktokChapterId } from '@/api/models/tiktok-round-data'
import { ContentBackground } from '@/pages/channel/tiktok/components/chapters/content/content-background'
import { ContentCategoryHashtags } from '@/pages/channel/tiktok/components/chapters/content/content-category-hashtags'
import { ContentFormatsParts } from '@/pages/channel/tiktok/components/chapters/content/content-formats-parts'
import { ContentInsideVideos } from '@/pages/channel/tiktok/components/chapters/content/content-inside-videos'
import { ContentRealParts } from '@/pages/channel/tiktok/components/chapters/content/content-real-parts'
import { ContentSearch } from '@/pages/channel/tiktok/components/chapters/content/content-search'
import { ContentThemesParts } from '@/pages/channel/tiktok/components/chapters/content/content-themes-parts'
import {
  CONTENT_CHAPTER,
  PAGES_CONTENT_CHAPTER,
} from '@/pages/channel/tiktok/components/chapters/content/utils/content-parts'
import { ResearchSection } from '@/pages/channel/tiktok/components/research-section'
import { ChapterOpening } from '@/pages/channel/tiktok/components/shared/chapter-opening'
import { useTiktokRound } from '@/pages/channel/tiktok/contexts/tiktok-round-context'
import { readTiktokPages } from '@/pages/channel/tiktok/utils/brand-readings'

export function ContentSection() {
  const { round } = useTiktokRound()
  const hasPages = readTiktokPages(round.data) !== null
  const chapter = hasPages ? PAGES_CONTENT_CHAPTER : CONTENT_CHAPTER

  return (
    <ResearchSection id={TiktokChapterId.CONTENT} title="Conteúdo" note={chapter.note}>
      <ChapterOpening opening={round.data.content.opening} shortcuts={chapter.shortcuts} />
      {hasPages ? (
        <>
          <ContentSearch />
          <ContentCategoryHashtags />
          <ContentInsideVideos />
          <ContentThemesParts />
          <ContentFormatsParts />
          <ContentBackground />
        </>
      ) : (
        <>
          <ContentRealParts />
          <ContentThemesParts />
          <ContentFormatsParts />
        </>
      )}
    </ResearchSection>
  )
}
