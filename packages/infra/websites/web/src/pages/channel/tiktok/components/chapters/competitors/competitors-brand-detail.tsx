import { CompetitorsBrandRhythm } from '@/pages/channel/tiktok/components/chapters/competitors/competitors-brand-rhythm'
import { CompetitorsBrandUnmeasured } from '@/pages/channel/tiktok/components/chapters/competitors/competitors-brand-unmeasured'
import { CompetitorsBrandVideos } from '@/pages/channel/tiktok/components/chapters/competitors/competitors-brand-videos'
import { CompetitorsReadVideos } from '@/pages/channel/tiktok/components/chapters/competitors/competitors-read-videos'
import { nameBrand } from '@/pages/channel/tiktok/components/chapters/competitors/utils/name-brand'
import type { BrandReading } from '@/pages/channel/tiktok/utils/brand-readings'

export function CompetitorsBrandDetail({ brand }: { brand: BrandReading }) {
  const { measured } = brand

  if (measured === null) return <CompetitorsBrandUnmeasured brand={brand} />

  return (
    <div className="grid gap-4">
      <CompetitorsReadVideos brand={brand} reading={measured.reading} />
      <CompetitorsBrandRhythm brand={nameBrand(brand)} measured={measured} />
      {measured.reading.posts.length > 0 && <CompetitorsBrandVideos measured={measured} />}
    </div>
  )
}
