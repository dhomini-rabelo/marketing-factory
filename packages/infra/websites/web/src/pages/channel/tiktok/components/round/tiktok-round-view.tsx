import type { ComponentType } from 'react'
import { TiktokChapterId } from '@/api/models/tiktok-round-data'
import { ChannelSection } from '@/pages/channel/tiktok/components/chapters/channel/channel-section'
import { CompetitorsSection } from '@/pages/channel/tiktok/components/chapters/competitors/competitors-section'
import { ContentSection } from '@/pages/channel/tiktok/components/chapters/content/content-section'
import { CreatorsSection } from '@/pages/channel/tiktok/components/chapters/creators/creators-section'
import { CustomersSection } from '@/pages/channel/tiktok/components/chapters/customers/customers-section'
import { MarketSection } from '@/pages/channel/tiktok/components/chapters/market/market-section'
import { OpportunitiesSection } from '@/pages/channel/tiktok/components/chapters/opportunities/opportunities-section'
import { SummarySection } from '@/pages/channel/tiktok/components/chapters/summary/summary-section'
import { useTiktokRound } from '@/pages/channel/tiktok/contexts/tiktok-round-context'
import { listChapterParts } from '@/pages/channel/tiktok/utils/page-parts'

const CHAPTER_SECTIONS: Record<TiktokChapterId, ComponentType> = {
  [TiktokChapterId.SUMMARY]: SummarySection,
  [TiktokChapterId.MARKET]: MarketSection,
  [TiktokChapterId.CUSTOMERS]: CustomersSection,
  [TiktokChapterId.COMPETITORS]: CompetitorsSection,
  [TiktokChapterId.CHANNEL]: ChannelSection,
  [TiktokChapterId.CONTENT]: ContentSection,
  [TiktokChapterId.CREATORS]: CreatorsSection,
  [TiktokChapterId.OPPORTUNITIES]: OpportunitiesSection,
}

export function TiktokRoundView() {
  const { round } = useTiktokRound()

  return listChapterParts(round.data).map(({ id }) => {
    const ChapterSection = CHAPTER_SECTIONS[id]

    return <ChapterSection key={id} />
  })
}
