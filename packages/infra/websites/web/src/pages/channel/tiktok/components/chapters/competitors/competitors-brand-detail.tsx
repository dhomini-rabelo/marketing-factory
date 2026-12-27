import { CompetitorsBrandRhythm } from '@/pages/channel/tiktok/components/chapters/competitors/competitors-brand-rhythm'
import { CompetitorsBrandUnmeasured } from '@/pages/channel/tiktok/components/chapters/competitors/competitors-brand-unmeasured'
import { CompetitorsPostList } from '@/pages/channel/tiktok/components/chapters/competitors/competitors-post-list'
import { CompetitorsReadVideos } from '@/pages/channel/tiktok/components/chapters/competitors/competitors-read-videos'
import { describeRecentFinding } from '@/pages/channel/tiktok/components/chapters/competitors/utils/describe-recent-finding'
import { nameBrand } from '@/pages/channel/tiktok/components/chapters/competitors/utils/name-brand'
import type { BrandReading } from '@/pages/channel/tiktok/utils/brand-readings'

export function CompetitorsBrandDetail({ brand }: { brand: BrandReading }) {
  const { measured } = brand

  if (measured === null) return <CompetitorsBrandUnmeasured brand={brand} />

  const { posts, readDay } = measured.reading

  return (
    <div className="grid gap-4">
      <CompetitorsReadVideos brand={brand} reading={measured.reading} />
      <CompetitorsBrandRhythm brand={nameBrand(brand)} measured={measured} />
      {posts.length > 0 && (
        <CompetitorsPostList
          title="Os mais recentes"
          finding={describeRecentFinding(posts[0])}
          posts={posts}
          readDay={readDay}
        />
      )}
    </div>
  )
}
