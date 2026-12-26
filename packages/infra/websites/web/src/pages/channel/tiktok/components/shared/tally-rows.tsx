import { TallyEntry } from '@/pages/channel/tiktok/components/shared/tally-entry'
import { describeCount } from '@/pages/channel/tiktok/utils/describe-count'
import { describeTallyFlag, type TallyListOptions } from '@/pages/channel/tiktok/utils/tally-options'
import type { TallyRow } from '@/pages/channel/tiktok/utils/tally-sheets'

type TallyRowsProps = {
  rows: TallyRow[]
  total: number
  options: TallyListOptions
}

export function TallyRows({ rows, total, options }: TallyRowsProps) {
  const { quotes = 1, labels = {} } = options

  return rows.map((row, index) => (
    <TallyEntry
      key={`${row.label}-${index}`}
      label={labels[row.label] ?? row.label}
      count={describeCount(row, total)}
      flag={describeTallyFlag(row, options)}
      items={row.items.slice(0, quotes)}
    />
  ))
}
