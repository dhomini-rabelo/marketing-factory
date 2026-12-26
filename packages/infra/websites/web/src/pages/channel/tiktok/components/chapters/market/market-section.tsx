import { TiktokChapterId } from '@/api/models/tiktok-round-data'
import { ResearchSection } from '@/pages/channel/tiktok/components/research-section'

export function MarketSection() {
  return <ResearchSection id={TiktokChapterId.MARKET} title="Mercado" />
}
