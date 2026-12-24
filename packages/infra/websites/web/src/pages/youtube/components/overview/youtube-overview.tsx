import { AudienceQuestionsBlock } from '@/pages/youtube/components/overview/audience-questions-block'
import { BrandMentionsBlock } from '@/pages/youtube/components/overview/brand-mentions-block'
import { ComparisonBlock } from '@/pages/youtube/components/overview/comparison-block'
import { ConclusionsBlock } from '@/pages/youtube/components/overview/conclusions-block'
import { CreatorsBlock } from '@/pages/youtube/components/overview/creators-block'
import { GapsBlock } from '@/pages/youtube/components/overview/gaps-block'
import { LimitsBlock } from '@/pages/youtube/components/overview/limits-block'
import { OutreachBlock } from '@/pages/youtube/components/overview/outreach-block'
import { SearchesBlock } from '@/pages/youtube/components/overview/searches-block'
import { TopVideosBlock } from '@/pages/youtube/components/overview/top-videos-block'
import { TypesAndThemesBlock } from '@/pages/youtube/components/overview/types-and-themes-block'
import type { YoutubeBlockProps } from '@/pages/youtube/utils/youtube-block'

export function YoutubeOverview({ research }: YoutubeBlockProps) {
  return (
    <div data-secao="visao-geral">
      <ComparisonBlock research={research} />
      <ConclusionsBlock research={research} />
      <TopVideosBlock research={research} />
      <OutreachBlock research={research} />
      <CreatorsBlock research={research} />
      <TypesAndThemesBlock research={research} />
      <SearchesBlock research={research} />
      <BrandMentionsBlock research={research} />
      <AudienceQuestionsBlock research={research} />
      <GapsBlock research={research} />
      <LimitsBlock research={research} />
    </div>
  )
}
