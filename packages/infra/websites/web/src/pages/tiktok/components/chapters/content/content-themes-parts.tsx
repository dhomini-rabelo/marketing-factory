import { ContentCommunication } from '@/pages/tiktok/components/chapters/content/content-communication'
import { ContentReading } from '@/pages/tiktok/components/chapters/content/content-reading'
import { ContentThemes } from '@/pages/tiktok/components/chapters/content/content-themes'

export function ContentThemesParts() {
  return (
    <>
      <ContentReading />
      <ContentThemes />
      <ContentCommunication />
    </>
  )
}
