import { CreatorsUgcLeftOutBrand } from '@/pages/channel/tiktok/components/chapters/creators/creators-ugc-left-out-brand'
import type { BrandUgc } from '@/pages/channel/tiktok/utils/brand-ugc'

export function CreatorsUgcLeftOut({ brands }: { brands: BrandUgc[] }) {
  const withLeftOut = brands.filter((brand) => brand.leftOut.length > 0)

  if (withLeftOut.length === 0) return null

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-1.5">
      {withLeftOut.map((brand) => (
        <CreatorsUgcLeftOutBrand key={brand.key} brand={brand} />
      ))}
    </div>
  )
}
