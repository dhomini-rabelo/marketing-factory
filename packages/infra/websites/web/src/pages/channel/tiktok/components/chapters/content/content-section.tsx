import { TiktokChapterId } from '@/api/models/tiktok-round-data'
import { ContentFormatsParts } from '@/pages/channel/tiktok/components/chapters/content/content-formats-parts'
import { ContentRealParts } from '@/pages/channel/tiktok/components/chapters/content/content-real-parts'
import { ContentThemesParts } from '@/pages/channel/tiktok/components/chapters/content/content-themes-parts'
import { ResearchSection } from '@/pages/channel/tiktok/components/research-section'

export function ContentSection() {
  return (
    <ResearchSection id={TiktokChapterId.CONTENT} title="Conteúdo">
      <ContentRealParts />
      <ContentThemesParts />
      <ContentFormatsParts />
    </ResearchSection>
  )
}
