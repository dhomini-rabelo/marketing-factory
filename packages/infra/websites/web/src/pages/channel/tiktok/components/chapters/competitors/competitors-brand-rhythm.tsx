import { CompetitorsWeekdays } from '@/pages/channel/tiktok/components/chapters/competitors/competitors-weekdays'
import { describeLeftOutDays } from '@/pages/channel/tiktok/components/chapters/competitors/utils/describe-weekdays'
import {
  describeRhythm,
  isWithoutReadVideos,
} from '@/pages/channel/tiktok/components/chapters/competitors/utils/describe-rhythm'
import { listRhythmTiles } from '@/pages/channel/tiktok/components/chapters/competitors/utils/rhythm-tiles'
import { FindingLine } from '@/pages/channel/tiktok/components/shared/finding-line'
import type { MeasuredProfile } from '@/pages/channel/tiktok/utils/brand-readings'
import { countWeekdays, findWeekdayPeriod } from '@/pages/channel/tiktok/utils/weekday-counts'

type CompetitorsBrandRhythmProps = { brand: string; measured: MeasuredProfile }

export function CompetitorsBrandRhythm({ brand, measured }: CompetitorsBrandRhythmProps) {
  const sentence = <FindingLine>{describeRhythm(brand, measured)}</FindingLine>

  if (isWithoutReadVideos(measured)) return sentence

  return (
    <div className="grid gap-3">
      {sentence}
      <dl className="grid grid-cols-5 gap-2">
        {listRhythmTiles(measured).map((tile) => (
          <div key={tile.label} className="rounded-3 bg-card p-3 shadow-1">
            <dt className="text-[11px] font-bold uppercase text-ink-3">{tile.label}</dt>
            <dd className="font-brand text-[18px] font-extrabold">{tile.value}</dd>
            {tile.detail && <dd className="text-[11.5px] text-ink-3">{tile.detail}</dd>}
          </div>
        ))}
      </dl>
      {measured.rhythm.lastPost && (
        <CompetitorsWeekdays
          brand={brand}
          weekdays={countWeekdays(measured.reading)}
          period={findWeekdayPeriod(measured.reading)}
          leftOut={describeLeftOutDays(measured.reading)}
        />
      )}
    </div>
  )
}
