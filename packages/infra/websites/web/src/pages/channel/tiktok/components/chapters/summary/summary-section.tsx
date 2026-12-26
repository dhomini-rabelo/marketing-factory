import { TiktokChapterId } from '@/api/models/tiktok-round-data'
import { ResearchSection } from '@/pages/channel/tiktok/components/research-section'

export function SummarySection() {
  return <ResearchSection id={TiktokChapterId.SUMMARY} title="Resumo" />
}
