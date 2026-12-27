import { CreatorsFrequencyRow } from '@/pages/channel/tiktok/components/chapters/creators/creators-frequency-row'
import {
  describeReadDayVideos,
  EMPTY_GROUP,
  filterByOrigin,
  listMonthColumns,
  nameUgcBrand,
} from '@/pages/channel/tiktok/components/chapters/creators/utils/describe-frequency'
import { WideTable } from '@/pages/channel/tiktok/components/shared/wide-table'
import { listDistinctVideos, type BrandUgc } from '@/pages/channel/tiktok/utils/brand-ugc'
import { formatDay } from '@/pages/channel/tiktok/utils/number-format'
import { countUgcByMonth, type UgcCalendar } from '@/pages/channel/tiktok/utils/ugc-months'
import { VIDEO_ORIGIN_LABELS, type VideoOrigin } from '@/pages/channel/tiktok/utils/video-origin'

type CreatorsFrequencyBoardProps = {
  brands: BrandUgc[]
  origin: VideoOrigin
  calendar: UgcCalendar
}

export function CreatorsFrequencyBoard({ brands, origin, calendar }: CreatorsFrequencyBoardProps) {
  const videos = listDistinctVideos(brands, origin)
  const label = VIDEO_ORIGIN_LABELS[origin]
  const listed = brands.filter((brand) => brand.searches.length > 0 || brand.videos.length > 0)
  const readDays = brands.map((brand) => brand.readDay).filter((readDay) => readDay !== null)
  const hasDifferentReadDays = new Set(readDays).size > 1
  const readDayNote = describeReadDayVideos(
    brands.map((brand) => ({ coverage: brand, videos: filterByOrigin(brand.videos, origin) })),
    calendar,
  )

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] content-start gap-1.5 rounded-3 bg-card px-4 py-3 shadow-1">
      <p>
        <span className="rounded-full bg-ink px-2.5 py-0.5 text-[11.5px] font-bold text-card">
          {label}
        </span>
      </p>
      {videos.length === 0 ? (
        <p className="text-[12.5px] text-ink-3">{EMPTY_GROUP}</p>
      ) : (
        <WideTable
          label={`Vídeos de terceiros por mês: ${label}`}
          columns={[{ label: 'Marca', width: 120 }, ...listMonthColumns(calendar)]}
        >
          {listed.map((brand) => (
            <CreatorsFrequencyRow
              key={brand.key}
              brand={nameUgcBrand(brand)}
              counts={countUgcByMonth(filterByOrigin(brand.videos, origin), calendar, brand)}
              readNote={
                hasDifferentReadDays && brand.readDay !== null
                  ? `lida em ${formatDay(brand.readDay)}`
                  : null
              }
            />
          ))}
        </WideTable>
      )}
      {readDayNote && <p className="text-[12px] text-ink-3">{readDayNote}</p>}
    </div>
  )
}
