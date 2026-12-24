import type { ReactNode } from 'react'

type DataTableProps = {
  label: string
  columns: string[]
  children: ReactNode
}

export function DataTable({ label, columns, children }: DataTableProps) {
  return (
    <div role="region" aria-label={label} tabIndex={0} className="min-w-0 overflow-x-auto [container-type:inline-size]">
      <table className="w-full min-w-[760px] text-left text-[12.5px]">
        <thead>
          <tr>
            {columns.map((column) => (
              <th key={column} scope="col" className="pb-1.5 pr-2 text-[11px] font-bold uppercase text-ink-3">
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
