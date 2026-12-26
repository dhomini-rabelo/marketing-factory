import { CARD_CLASS } from '@/pages/reddit/components/blocks/card-class-names'
import { FoldableRow } from '@/pages/reddit/components/blocks/table/foldable-row'
import { TableCells } from '@/pages/reddit/components/blocks/table/table-cells'
import { ProseBlocks } from '@/pages/reddit/components/blocks/text/prose-blocks'
import { RichTextContent } from '@/pages/reddit/components/blocks/text/rich-text-content'
import { cn } from '@/layout/utils/styles'
import type { ProseBlock, TableView } from '@/pages/reddit/utils/research-view'

type DataTableProps = {
  table: TableView
  intro?: ProseBlock[]
  outro?: ProseBlock[]
}

export function DataTable({ table, intro = [], outro = [] }: DataTableProps) {
  const { head, rows, visibleColumns } = table
  const shownHead = head.slice(0, visibleColumns ?? head.length)

  return (
    <div className={cn(CARD_CLASS, 'pb-1')}>
      <ProseBlocks blocks={intro} className="mb-2.5 border-b border-line pb-2.5" />
      <div data-block="table-scroll" className="relative overflow-x-auto">
        <table className={cn('w-full border-collapse text-[12.5px] leading-[1.45]', head.length > 2 && 'min-w-xl')}>
          <thead>
            <tr>
              {shownHead.map((label, index) => (
                <th key={index} className="pr-2 pb-1.5 text-left align-bottom text-[11px] font-bold text-ink-3 uppercase">
                  <RichTextContent content={label} />
                </th>
              ))}
              {visibleColumns !== null && (
                <th className="w-5">
                  <span className="sr-only">Ficha</span>
                </th>
              )}
            </tr>
          </thead>
          <tbody>
            {rows.map((cells, index) =>
              visibleColumns === null ? (
                <tr key={index}>
                  <TableCells cells={cells} />
                </tr>
              ) : (
                <FoldableRow key={index} head={head} cells={cells} visibleColumns={visibleColumns} />
              ),
            )}
          </tbody>
        </table>
      </div>
      <ProseBlocks blocks={outro} className="border-t border-line pt-2.5 pb-2" />
    </div>
  )
}
