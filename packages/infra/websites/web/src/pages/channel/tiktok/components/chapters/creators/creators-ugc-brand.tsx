import {
  describeAccountWarnings,
  describeBrandSearches,
  describeBrandTotal,
} from '@/pages/channel/tiktok/components/chapters/creators/utils/describe-ugc'
import type { BrandUgc } from '@/pages/channel/tiktok/utils/brand-ugc'

export function CreatorsUgcBrand({ brand }: { brand: BrandUgc }) {
  return (
    <>
      <p className="font-bold">{brand.brand}</p>
      {describeAccountWarnings(brand).map((warning) => (
        <p key={warning} className="text-[11px] font-semibold text-attention">
          {warning}
        </p>
      ))}
      {brand.videos.length > 0 && (
        <div className="text-[11.5px] font-normal text-ink-3">
          <p>{describeBrandTotal(brand)}</p>
          <p>soma os três grupos</p>
          <p>{describeBrandSearches(brand)}</p>
        </div>
      )}
    </>
  )
}
