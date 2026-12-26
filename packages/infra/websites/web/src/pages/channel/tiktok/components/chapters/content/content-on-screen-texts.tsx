import { ItemQuote } from '@/pages/channel/tiktok/components/shared/item-quote'
import { TallyFootnotes } from '@/pages/channel/tiktok/components/shared/tally-footnotes'
import { TallyList } from '@/pages/channel/tiktok/components/shared/tally-list'
import { pluralize } from '@/pages/channel/tiktok/utils/describe-count'
import type { Tally } from '@/pages/channel/tiktok/utils/tally-sheets'

const AD_EXAMPLES = 2
const VIDEO_EXAMPLES = 1

export function ContentOnScreenTexts({ tally }: { tally: Tally }) {
  const hasRepeatedText = tally.rows.some((row) => !row.isSeenOnce)
  if (hasRepeatedText || tally.rows.length === 0) return <TallyList tally={tally} />

  const items = tally.rows.flatMap((row) => row.items)
  const examples = [
    ...items.filter((item) => item.source === 'ad').slice(0, AD_EXAMPLES),
    ...items.filter((item) => item.source === 'video').slice(0, VIDEO_EXAMPLES),
  ]

  return (
    <div className="grid gap-1.5">
      {tally.isSmallSample && <p className="text-[11.5px] font-semibold text-attention">amostra pequena</p>}
      <p className="text-[11.5px] text-ink-3">
        {pluralize(tally.rows.length, 'texto')} em {tally.total} {tally.total === 1 ? 'item' : 'itens'}, todos vistos
        uma vez. Exemplos:
      </p>
      <ul className="grid gap-1.5">
        {examples.map((item) => (
          <li key={item.id} className="border-t border-line pt-1.5">
            <ItemQuote item={{ ...item, opening: item.sheet.onScreenText }} />
          </li>
        ))}
      </ul>
      <TallyFootnotes tally={tally} />
    </div>
  )
}
