import { CreatorsUgcLeftOutCause } from '@/pages/channel/tiktok/components/chapters/creators/creators-ugc-left-out-cause'
import { describeLeftOutTotal } from '@/pages/channel/tiktok/components/chapters/creators/utils/describe-ugc'
import { LeftOutCause, type BrandUgc } from '@/pages/channel/tiktok/utils/brand-ugc'

export function CreatorsUgcLeftOutBrand({ brand }: { brand: BrandUgc }) {
  return (
    <details className="rounded-3 border border-line px-4 py-2 text-[12.5px]">
      <summary className="cursor-pointer font-semibold">{describeLeftOutTotal(brand)}</summary>
      <ul className="grid grid-cols-[minmax(0,1fr)] gap-1 pt-2">
        {Object.values(LeftOutCause).map((cause) => (
          <CreatorsUgcLeftOutCause
            key={cause}
            cause={cause}
            videos={brand.leftOut.filter((video) => video.cause === cause)}
          />
        ))}
      </ul>
    </details>
  )
}
