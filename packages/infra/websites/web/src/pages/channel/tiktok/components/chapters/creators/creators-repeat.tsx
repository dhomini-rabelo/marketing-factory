import { CreatorsRepeatRow } from '@/pages/channel/tiktok/components/chapters/creators/creators-repeat-row'
import {
  describeReadDayVideos,
  listMonthColumns,
} from '@/pages/channel/tiktok/components/chapters/creators/utils/describe-frequency'
import {
  describeRepeatFinding,
} from '@/pages/channel/tiktok/components/chapters/creators/utils/describe-repeat'
import { ChapterPart } from '@/pages/channel/tiktok/components/shared/chapter-part'
import { FindingLine } from '@/pages/channel/tiktok/components/shared/finding-line'
import { WideTable } from '@/pages/channel/tiktok/components/shared/wide-table'
import type { BrandUgc } from '@/pages/channel/tiktok/utils/brand-ugc'
import { listRepeatCreators } from '@/pages/channel/tiktok/utils/repeat-creators'
import { buildUgcCalendar } from '@/pages/channel/tiktok/utils/ugc-months'

export function CreatorsRepeat({ brands }: { brands: BrandUgc[] }) {
  const calendar = buildUgcCalendar(brands)

  if (!calendar) return null

  const creators = listRepeatCreators(brands)
  const readDayNote = describeReadDayVideos(
    creators.map(({ brandUgc, videos }) => ({ coverage: brandUgc, videos })),
    calendar,
  )
  const columns = [
    { label: 'Criador', width: 130 },
    { label: 'Marca', width: 90 },
    ...listMonthColumns(calendar),
    { label: 'Países', width: 130 },
  ]

  return (
    <ChapterPart id="criadores-repetem" title="Quem fez mais de um vídeo sobre a mesma marca">
      <FindingLine>{describeRepeatFinding(creators)}</FindingLine>
      {creators.length > 0 && (
        <div className="grid grid-cols-[minmax(0,1fr)] gap-1.5 rounded-3 bg-card px-4 py-3 shadow-1">
          <WideTable label="Criadores que repetem" columns={columns}>
            {creators.map((creator) => (
              <CreatorsRepeatRow key={creator.key} creator={creator} calendar={calendar} />
            ))}
          </WideTable>
          {readDayNote && <p className="text-[12px] text-ink-3">{readDayNote}</p>}
        </div>
      )}
    </ChapterPart>
  )
}
