import type { AnnotatedItem } from '@/pages/channel/tiktok/utils/annotated-items'
import type { Tally } from '@/pages/channel/tiktok/utils/tally-sheets'

type Slot = { items: AnnotatedItem[] }

function moveLeastUsedFirst(items: AnnotatedItem[], uses: Map<string, number>): AnnotatedItem[] {
  const countUses = (item: AnnotatedItem) => uses.get(item.opening) ?? 0
  const [example, ...others] = [...items].sort((first, second) => countUses(first) - countUses(second))
  if (!example) return items
  uses.set(example.opening, countUses(example) + 1)

  return [example, ...others]
}

export function spreadExamples(tallies: Tally[], visibleRows: number): Tally[] {
  const uses = new Map<string, number>()
  const copies = tallies.map((tally) => ({ ...tally, rows: tally.rows.map((row) => ({ ...row })) }))
  const assign = (slots: Slot[]) =>
    [...slots]
      .sort((first, second) => first.items.length - second.items.length)
      .forEach((slot) => {
        slot.items = moveLeastUsedFirst(slot.items, uses)
      })

  assign(copies.flatMap((tally) => tally.rows.slice(0, visibleRows)))
  copies.forEach((tally) => {
    tally.unknownItems = moveLeastUsedFirst(tally.unknownItems, uses)
    tally.absentItems = moveLeastUsedFirst(tally.absentItems, uses)
  })
  assign(copies.flatMap((tally) => tally.rows.slice(visibleRows)))

  return copies
}
