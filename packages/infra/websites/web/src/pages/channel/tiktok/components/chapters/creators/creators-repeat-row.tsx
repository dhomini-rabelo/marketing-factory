import { CreatorsMonthCell } from '@/pages/channel/tiktok/components/chapters/creators/creators-month-cell'
import { describeCreatorCountries } from '@/pages/channel/tiktok/components/chapters/creators/utils/describe-repeat'
import { describeAccount } from '@/pages/channel/tiktok/components/chapters/creators/utils/describe-ugc'
import type { RepeatCreator } from '@/pages/channel/tiktok/utils/repeat-creators'
import { countUgcByMonth, type UgcCalendar } from '@/pages/channel/tiktok/utils/ugc-months'

type CreatorsRepeatRowProps = { creator: RepeatCreator; calendar: UgcCalendar }

export function CreatorsRepeatRow({ creator, calendar }: CreatorsRepeatRowProps) {
  const counts = countUgcByMonth(creator.videos, calendar)
  const account = describeAccount(creator.account)

  return (
    <tr className="border-t border-line">
      <th scope="row" className="break-words py-1.5 pr-2 text-left align-top">
        <a
          href={`https://www.tiktok.com/${account}`}
          target="_blank"
          rel="noopener noreferrer"
          className="font-bold text-brand"
        >
          {account}
        </a>
      </th>
      <td className="break-words py-1.5 pr-2 align-top">{creator.brand}</td>
      {[counts.before, ...counts.months].map((count, position) => (
        <CreatorsMonthCell key={position} count={count} />
      ))}
      <td className="break-words py-1.5 pr-2 align-top">{describeCreatorCountries(creator)}</td>
    </tr>
  )
}
