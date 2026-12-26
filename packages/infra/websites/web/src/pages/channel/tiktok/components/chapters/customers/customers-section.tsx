import { TiktokChapterId } from '@/api/models/tiktok-round-data'
import { ResearchSection } from '@/pages/channel/tiktok/components/research-section'

export function CustomersSection() {
  return <ResearchSection id={TiktokChapterId.CUSTOMERS} title="Clientes" />
}
