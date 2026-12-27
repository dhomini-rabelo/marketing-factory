import { CreatorsMonthCell } from '@/pages/channel/tiktok/components/chapters/creators/creators-month-cell'
import type { UgcMonthCounts } from '@/pages/channel/tiktok/utils/ugc-months'

type CreatorsFrequencyRowProps = { brand: string; counts: UgcMonthCounts; readNote: string | null }

export function CreatorsFrequencyRow({ brand, counts, readNote }: CreatorsFrequencyRowProps) {
  return (
    <tr className="border-t border-line">
      <th scope="row" className="break-words py-1.5 pr-2 text-left align-top font-bold">
        {brand}
        {readNote && <span className="block text-[11.5px] font-normal text-ink-3">{readNote}</span>}
      </th>
      {[counts.before, ...counts.months].map((count, position) => (
        <CreatorsMonthCell key={position} count={count} showsAccounts />
      ))}
    </tr>
  )
}
