import { TallyRowItem } from '@/pages/reddit/components/blocks/tally/tally-row-item'
import type { TallyRow } from '@/pages/reddit/utils/research-view'

type TallyListProps = {
  rows: TallyRow[]
}

export function TallyList({ rows }: TallyListProps) {
  if (rows.length === 0) return null

  return (
    <ul className="grid grid-cols-1 gap-1.5">
      {rows.map((row, index) => (
        <TallyRowItem key={index} row={row} />
      ))}
    </ul>
  )
}
