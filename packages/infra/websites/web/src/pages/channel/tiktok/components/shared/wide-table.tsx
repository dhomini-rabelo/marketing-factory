import type { ReactNode } from 'react'
import { DataTable, type Column } from '@/pages/channel/tiktok/components/data-table'

type WideTableProps = {
  label: string
  columns: Column[]
  children: ReactNode
}

export function WideTable({ label, columns, children }: WideTableProps) {
  return (
    <div className="overflow-x-auto">
      <div className="min-w-[760px] md:max-xl:min-w-0 md:max-xl:[&_col]:!w-auto md:max-xl:[&_table]:table-auto">
        <DataTable label={label} columns={columns}>
          {children}
        </DataTable>
      </div>
    </div>
  )
}
