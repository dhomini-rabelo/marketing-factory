import { useContext, type ReactNode } from 'react'
import { formatNumber } from '@/pages/search-performance/utils/format-snapshot-values'
import { EmbeddedDetailContext } from '@/pages/youtube/components/competitor/embedded-detail-context'
import { ListDialogButton } from '@/pages/youtube/components/overview/detail-lists/list-dialog-button'
import { countBy } from '@/pages/youtube/utils/count-by'

const EXAMPLES_PER_KIND = 2

type KindCardsProps<Kind extends string, Item extends { kind: Kind }> = {
  items: Item[]
  labels: Record<Kind, string>
  seeAllLabel: string
  dialogTitle: string
  renderList: (items: Item[]) => ReactNode
}

export function KindCards<Kind extends string, Item extends { kind: Kind }>({
  items,
  labels,
  seeAllLabel,
  dialogTitle,
  renderList,
}: KindCardsProps<Kind, Item>) {
  const Heading = useContext(EmbeddedDetailContext) ? 'h6' : 'h4'

  return (
    <div className="grid grid-cols-1 gap-3.5 border-t border-line px-4 py-3 lg:grid-cols-2 xl:grid-cols-3">
      {countBy(items, (item) => item.kind).map(({ key, count }) => {
        const ofKind = items.filter((item) => item.kind === key)
        return (
          <article
            key={key}
            data-tipo={key}
            className="grid min-w-0 content-start gap-2 rounded-2 border border-line p-3 [overflow-wrap:anywhere]"
          >
            <Heading className="text-[13px] font-bold">
              <b className="mr-1.5 text-[20px] tabular-nums">{formatNumber(count)}</b>
              {labels[key]}
            </Heading>
            {renderList(ofKind.slice(0, EXAMPLES_PER_KIND))}
            {count > EXAMPLES_PER_KIND && (
              <div>
                <ListDialogButton label={`${seeAllLabel} (${formatNumber(count)})`} title={`${dialogTitle}: ${labels[key]}`}>
                  {renderList(ofKind)}
                </ListDialogButton>
              </div>
            )}
          </article>
        )
      })}
    </div>
  )
}
