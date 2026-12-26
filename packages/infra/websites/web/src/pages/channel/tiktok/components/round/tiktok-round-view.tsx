import { ChannelSection } from '@/pages/channel/tiktok/components/chapters/channel/channel-section'
import { CompetitorsSection } from '@/pages/channel/tiktok/components/chapters/competitors/competitors-section'
import { ContentSection } from '@/pages/channel/tiktok/components/chapters/content/content-section'
import { CreatorsSection } from '@/pages/channel/tiktok/components/chapters/creators/creators-section'
import { CustomersSection } from '@/pages/channel/tiktok/components/chapters/customers/customers-section'
import { MarketSection } from '@/pages/channel/tiktok/components/chapters/market/market-section'
import { OpportunitiesSection } from '@/pages/channel/tiktok/components/chapters/opportunities/opportunities-section'
import { SummarySection } from '@/pages/channel/tiktok/components/chapters/summary/summary-section'

export function TiktokRoundView() {
  return (
    <>
      <SummarySection />
      <MarketSection />
      <CustomersSection />
      <CompetitorsSection />
      <ChannelSection />
      <ContentSection />
      <CreatorsSection />
      <OpportunitiesSection />
    </>
  )
}
