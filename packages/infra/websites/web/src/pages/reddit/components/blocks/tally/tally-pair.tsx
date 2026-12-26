import { TallyCard } from '@/pages/reddit/components/blocks/tally/tally-card'
import type { TallyView } from '@/pages/reddit/utils/research-view'

type TallyPairProps = {
  tallies: TallyView[]
}

export function TallyPair({ tallies }: TallyPairProps) {
  return (
    <div className="grid grid-cols-2 items-start gap-3 max-[860px]:grid-cols-1">
      {tallies.map((tally) => (
        <TallyCard key={tally.side} tally={tally} />
      ))}
    </div>
  )
}
