import type { ReactNode } from 'react'

export type Column = { label: string; width?: number }

type DataTableProps = {
  label: string
  columns: Column[]
  children: ReactNode
}

export function DataTable({ label, columns, children }: DataTableProps) {
  return (
    <table aria-label={label} className="w-full table-fixed border-collapse text-left text-[12.5px]">
      <colgroup>
        {columns.map((column) => (
          <col key={column.label} style={{ width: column.width }} />
        ))}
      </colgroup>
      <thead>
        <tr>
          {columns.map((column) => (
            <th key={column.label} scope="col" className="pb-1.5 pr-2 align-bottom text-[11px] font-bold uppercase text-ink-3">
              {column.label}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>{children}</tbody>
    </table>
  )
}
