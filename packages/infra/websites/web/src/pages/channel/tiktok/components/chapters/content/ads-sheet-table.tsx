import { AdsResult } from '@/pages/channel/tiktok/components/chapters/content/ads-result'
import { AdsSheetDetail } from '@/pages/channel/tiktok/components/chapters/content/ads-sheet-detail'
import { quoteOpening } from '@/pages/channel/tiktok/components/chapters/content/quote-opening'
import { DataTable } from '@/pages/channel/tiktok/components/data-table'
import { ExpandableRow } from '@/pages/channel/tiktok/components/expandable-row'
import { ShowMoreButton } from '@/pages/channel/tiktok/components/shared/show-more-button'
import { useCappedItems } from '@/pages/channel/tiktok/hooks/use-capped-items'
import type { AnnotatedItem } from '@/pages/channel/tiktok/utils/annotated-items'
import { readListed } from '@/pages/channel/tiktok/utils/round-values'

type AdsSheetTableProps = {
  label: string
  resultLabel: string
  items: AnnotatedItem[]
}

export function AdsSheetTable({ label, resultLabel, items }: AdsSheetTableProps) {
  const { state, actions } = useCappedItems(items)
  const columns = [
    { label: 'Abertura e quem publicou' },
    { label: 'Tipo, tom e tema', width: 138 },
    { label: resultLabel, width: 104 },
    { label: ' ', width: 20 },
  ]

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-2">
      <DataTable label={label} columns={columns}>
        {state.visibleItems.map((item) => (
          <ExpandableRow
            key={item.id}
            label={`Ficha de ${item.publisher}: ${item.opening}`}
            cells={[
              <>
                <p className="text-[13px] font-bold leading-snug">{quoteOpening(item.opening)}</p>
                <p className="pt-0.5 text-[11.5px] text-ink-3">{item.publisher}</p>
              </>,
              <span className="grid gap-0.5 leading-snug">
                <span>{readListed(item.sheet.videoType ?? item.sheet.mediaFormat)}</span>
                <span className="text-ink-3">{readListed(item.sheet.tone)}</span>
                <span className="pt-0.5">{item.sheet.theme.text}</span>
              </span>,
              <span className="leading-snug tabular-nums">
                <AdsResult item={item} />
              </span>,
            ]}
          >
            <AdsSheetDetail item={item} />
          </ExpandableRow>
        ))}
      </DataTable>
      <ShowMoreButton hiddenCount={state.hiddenCount} isExpanded={state.isExpanded} onClick={actions.toggle} />
    </div>
  )
}
