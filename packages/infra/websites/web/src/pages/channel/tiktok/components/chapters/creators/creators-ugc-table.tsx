import { CreatorsUgcRow } from '@/pages/channel/tiktok/components/chapters/creators/creators-ugc-row'
import { UGC_READ_NOTE } from '@/pages/channel/tiktok/components/chapters/creators/utils/describe-ugc'
import { ReadNote } from '@/pages/channel/tiktok/components/shared/read-note'
import { WideTable } from '@/pages/channel/tiktok/components/shared/wide-table'
import type { BrandUgc } from '@/pages/channel/tiktok/utils/brand-ugc'
import { VIDEO_ORIGIN_LABELS, VIDEO_ORIGINS } from '@/pages/channel/tiktok/utils/video-origin'

const COLUMNS = [
  { label: 'Marca', width: 170 },
  ...VIDEO_ORIGINS.map((origin) => ({ label: VIDEO_ORIGIN_LABELS[origin] })),
]

export function CreatorsUgcTable({ brands }: { brands: BrandUgc[] }) {
  const readDays = brands.map((brand) => brand.readDay).filter((day) => day !== null)

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-1.5 rounded-3 bg-card px-4 py-3 shadow-1">
      <ReadNote readDays={readDays}>{UGC_READ_NOTE}</ReadNote>
      <WideTable label="UGC por marca" columns={COLUMNS}>
        {brands.map((brand) => (
          <CreatorsUgcRow key={brand.key} brand={brand} />
        ))}
      </WideTable>
    </div>
  )
}
