import { CreatorsUgcBrand } from '@/pages/channel/tiktok/components/chapters/creators/creators-ugc-brand'
import { CreatorsUgcVideos } from '@/pages/channel/tiktok/components/chapters/creators/creators-ugc-videos'
import { NOT_COLLECTED, NONE_FOUND } from '@/pages/channel/tiktok/components/chapters/creators/utils/describe-frequency'
import { describeNothingFound } from '@/pages/channel/tiktok/components/chapters/creators/utils/describe-ugc'
import type { BrandUgc } from '@/pages/channel/tiktok/utils/brand-ugc'
import { VIDEO_ORIGINS } from '@/pages/channel/tiktok/utils/video-origin'

export function CreatorsUgcRow({ brand }: { brand: BrandUgc }) {
  const emptyGroupText = brand.searches.length === 0 ? NOT_COLLECTED : NONE_FOUND

  return (
    <tr className="border-t border-line">
      <th scope="row" className="break-words py-2 pr-2 text-left align-top">
        <CreatorsUgcBrand brand={brand} />
      </th>
      {brand.videos.length === 0 ? (
        <td colSpan={VIDEO_ORIGINS.length} className="py-2 align-top text-ink-3">
          {describeNothingFound(brand)}
        </td>
      ) : (
        VIDEO_ORIGINS.map((origin) => (
          <td key={origin} className="break-words py-2 pr-2 align-top">
            <CreatorsUgcVideos
              videos={brand.videos.filter((video) => video.origin.origin === origin)}
              emptyText={emptyGroupText}
            />
          </td>
        ))
      )}
    </tr>
  )
}
