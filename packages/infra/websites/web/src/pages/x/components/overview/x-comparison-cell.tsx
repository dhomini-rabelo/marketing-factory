import type { ReactNode } from 'react'

type XComparisonCellProps = {
  label: string
  children: ReactNode
}

export function XComparisonCell({ label, children }: XComparisonCellProps) {
  return (
    <td
      data-label={label}
      className="px-3 py-2 align-top max-sm:flex max-sm:justify-between max-sm:gap-3 max-sm:before:text-xs max-sm:before:text-ink-3 max-sm:before:content-[attr(data-label)]"
    >
      <div className="min-w-0 max-sm:text-right">{children}</div>
    </td>
  )
}
