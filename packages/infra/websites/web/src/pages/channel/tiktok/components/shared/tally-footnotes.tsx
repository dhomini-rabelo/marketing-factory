import { TallyEntry } from '@/pages/channel/tiktok/components/shared/tally-entry'
import type { Tally } from '@/pages/channel/tiktok/utils/tally-sheets'

export function TallyFootnotes({ tally }: { tally: Tally }) {
  return (
    <ul className="grid gap-1.5">
      {tally.unknownItems.length > 0 && (
        <TallyEntry
          label="não dá para saber"
          count={`${tally.unknownItems.length} de ${tally.total}, contado à parte`}
          items={tally.unknownItems.slice(0, 1)}
        />
      )}
      {tally.absentLabel && (
        <TallyEntry
          label={tally.absentLabel}
          count={`${tally.absentItems.length} de ${tally.total}`}
          items={tally.absentItems.slice(0, 1)}
        />
      )}
    </ul>
  )
}
