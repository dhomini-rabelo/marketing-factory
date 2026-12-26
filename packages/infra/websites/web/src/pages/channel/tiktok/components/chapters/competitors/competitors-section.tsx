import { TiktokChapterId } from '@/api/models/tiktok-round-data'
import { ResearchSection } from '@/pages/channel/tiktok/components/research-section'

export function CompetitorsSection() {
  return <ResearchSection id={TiktokChapterId.COMPETITORS} title="Concorrentes" />
}
