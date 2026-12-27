import type { ReactNode } from 'react'
import { cn } from '@/layout/utils/styles'

type DataTableProps = {
  label: string
  columns: string[]
  hasActionColumn?: boolean
  isStackedOnMobile?: boolean
  sort?: { columns: string[]; activeColumn: string; onSort: (column: string) => void }
  children: ReactNode
}

export function DataTable({
  label,
  columns,
  hasActionColumn = false,
  isStackedOnMobile = false,
  sort,
  children,
}: DataTableProps) {
  return (
    <div role="region" aria-label={label} tabIndex={0} className="min-w-0 overflow-x-auto [container-type:inline-size]">
      <table
        className={cn(
          'w-full min-w-[760px] text-left text-[12.5px]',
          isStackedOnMobile && 'max-sm:block max-sm:min-w-0',
        )}
      >
        <thead className={cn(isStackedOnMobile && 'max-sm:sr-only')}>
          <tr>
            {columns.map((column, position) => (
              <th
                key={column}
                scope="col"
                aria-sort={sort?.activeColumn === column ? 'descending' : undefined}
                className={cn(
                  'pb-1.5 pr-2 align-bottom text-[11px] font-bold uppercase text-ink-3',
                  hasActionColumn && position === columns.length - 1 && 'pr-0 text-right',
                )}
              >
                {sort?.columns.includes(column) ? (
                  <button type="button" className="text-left font-bold uppercase text-brand" onClick={() => sort.onSort(column)}>
                    {column}
                    {sort.activeColumn === column && <span aria-hidden="true"> ▾</span>}
                  </button>
                ) : (
                  column
                )}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className={cn(isStackedOnMobile && 'max-sm:block')}>{children}</tbody>
      </table>
    </div>
  )
}
