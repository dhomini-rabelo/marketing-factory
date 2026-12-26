import { Fragment, useId, useState, type MouseEvent } from 'react'
import { TableCells } from '@/pages/reddit/components/blocks/table/table-cells'
import { RichTextContent } from '@/pages/reddit/components/blocks/text/rich-text-content'
import { cn } from '@/layout/utils/styles'
import type { RichText } from '@/pages/reddit/utils/research-view'
import { toPlainText } from '@/pages/reddit/utils/to-plain-text'

type FoldableRowProps = {
  head: RichText[]
  cells: RichText[]
  visibleColumns: number
}

export function FoldableRow({ head, cells, visibleColumns }: FoldableRowProps) {
  const [isOpen, setIsOpen] = useState(false)
  const detailId = useId()

  function handleToggle() {
    setIsOpen((wasOpen) => !wasOpen)
  }

  function handleRowClick(event: MouseEvent<HTMLTableRowElement>) {
    if (!(event.target as Element).closest('a, button')) handleToggle()
  }

  return (
    <>
      <tr onClick={handleRowClick} className={cn('cursor-pointer hover:bg-code-bg', isOpen && 'bg-code-bg')}>
        <TableCells cells={cells.slice(0, visibleColumns)} />
        <td className="w-5 border-t border-line py-2 align-top">
          <button
            type="button"
            aria-expanded={isOpen}
            aria-controls={isOpen ? detailId : undefined}
            aria-label={`Ficha de ${toPlainText(cells[0] ?? [])}`}
            onClick={handleToggle}
            className="px-1 font-bold text-brand"
          >
            {isOpen ? '▾' : '▸'}
          </button>
        </td>
      </tr>
      {isOpen && (
        <tr id={detailId} className="bg-code-bg">
          <td colSpan={visibleColumns + 1} className="border-l-3 border-brand px-3 pt-1 pb-3">
            <dl className="grid grid-cols-[130px_minmax(0,1fr)] gap-x-2.5 gap-y-1 wrap-break-word max-[860px]:grid-cols-1">
              {head.slice(visibleColumns).map((label, index) => (
                <Fragment key={index}>
                  <dt className="text-ink-3">
                    <RichTextContent content={label} />
                  </dt>
                  <dd className="min-w-0">
                    <RichTextContent content={cells[visibleColumns + index] ?? []} />
                  </dd>
                </Fragment>
              ))}
            </dl>
          </td>
        </tr>
      )}
    </>
  )
}
