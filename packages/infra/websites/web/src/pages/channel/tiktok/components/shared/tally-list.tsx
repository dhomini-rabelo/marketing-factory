import { TallyFootnotes } from '@/pages/channel/tiktok/components/shared/tally-footnotes'
import { TallyRows } from '@/pages/channel/tiktok/components/shared/tally-rows'
import type { TallyListOptions } from '@/pages/channel/tiktok/utils/tally-options'
import type { Tally } from '@/pages/channel/tiktok/utils/tally-sheets'

const DEFAULT_VISIBLE_ROWS = 5

type TallyListProps = {
  title?: string
  tally: Tally
  options?: TallyListOptions
}

export function TallyList({ title, tally, options = {} }: TallyListProps) {
  const { visibleRows = DEFAULT_VISIBLE_ROWS } = options
  const hiddenRows = tally.rows.slice(visibleRows)

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-1.5">
      {title && <h4 className="text-[11px] font-bold uppercase text-ink-3">{title}</h4>}
      {tally.total === 0 && <p className="text-[12px] italic text-attention">sem dado: nada anotado neste mercado</p>}
      {tally.isSmallSample && <p className="text-[11.5px] font-semibold text-attention">amostra pequena</p>}
      <ul className="grid gap-1.5">
        <TallyRows rows={tally.rows.slice(0, visibleRows)} total={tally.total} options={options} />
      </ul>
      {hiddenRows.length > 0 && (
        <details>
          <summary className="cursor-pointer text-[11.5px] font-semibold text-brand">ver mais {hiddenRows.length}</summary>
          <ul className="grid gap-1.5 pt-1.5">
            <TallyRows rows={hiddenRows} total={tally.total} options={options} />
          </ul>
        </details>
      )}
      <TallyFootnotes tally={tally} />
    </div>
  )
}
