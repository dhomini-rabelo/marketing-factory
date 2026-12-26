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
      <div className="min-w-[760px]">
        <DataTable label={label} columns={columns}>
          {children}
        </DataTable>
      </div>
    </div>
  )
}
