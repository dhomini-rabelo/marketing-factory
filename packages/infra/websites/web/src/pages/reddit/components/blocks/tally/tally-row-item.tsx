import { RichTextContent } from '@/pages/reddit/components/blocks/text/rich-text-content'
import type { TallyRow } from '@/pages/reddit/utils/research-view'

type TallyRowItemProps = {
  row: TallyRow
}

export function TallyRowItem({ row }: TallyRowItemProps) {
  return (
    <li className="grid grid-cols-[176px_minmax(0,1fr)] gap-3 border-t border-line pt-1.5 wrap-break-word max-[860px]:grid-cols-1 max-[860px]:gap-1">
      <div className="min-w-0">
        <p className="text-[12.5px] leading-snug font-bold">
          <RichTextContent content={row.item} />
        </p>
        {row.count && (
          <p className="text-[11px] text-ink-3 tabular-nums">
            <RichTextContent content={row.count} />
          </p>
        )}
        {row.isSingleSighting && <p className="text-[11px] font-semibold text-attention">visto uma vez</p>}
      </div>
      <div className="min-w-0">
        {row.quote.kind === 'quoted' ? (
          <p className="text-[13px] leading-snug">
            “<RichTextContent content={row.quote.text} />”
          </p>
        ) : (
          <p className="text-xs text-attention italic">
            <RichTextContent content={row.quote.text} />
          </p>
        )}
        {row.translation && (
          <p className="text-xs text-ink-2">
            <RichTextContent content={row.translation} />
          </p>
        )}
        {row.source && (
          <p className="text-[11px] text-ink-3">
            <RichTextContent content={row.source} />
          </p>
        )}
      </div>
    </li>
  )
}
