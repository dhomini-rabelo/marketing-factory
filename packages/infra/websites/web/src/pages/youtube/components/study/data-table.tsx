import type { ReactNode } from 'react'
import { cn } from '@/layout/utils/styles'

type DataTableProps = {
  label: string
  columns: string[]
  hasActionColumn?: boolean
  children: ReactNode
}

export function DataTable({ label, columns, hasActionColumn = false, children }: DataTableProps) {
  return (
    <div role="region" aria-label={label} tabIndex={0} className="min-w-0 overflow-x-auto [container-type:inline-size]">
      <table className="w-full min-w-[760px] text-left text-[12.5px]">
        <thead>
          <tr>
            {columns.map((column, position) => (
              <th
                key={column}
                scope="col"
                className={cn(
                  'pb-1.5 pr-2 align-bottom text-[11px] font-bold uppercase text-ink-3',
                  hasActionColumn && position === columns.length - 1 && 'pr-0 text-right',
                )}
              >
                {column}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>{children}</tbody>
      </table>
    </div>
  )
}
