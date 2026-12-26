import { useState, type ReactNode } from 'react'
import { cn } from '@/layout/utils/styles'

type ExpandableRowProps = {
  cells: ReactNode[]
  actionLabel?: string
  children: ReactNode
}

export function ExpandableRow({ cells, actionLabel = 'fonte', children }: ExpandableRowProps) {
  const [isOpen, setIsOpen] = useState(false)

  return (
    <>
      <tr className="border-t border-line align-top">
        {cells.map((cell, position) => (
          <td key={position} className={cn('break-words py-2 pr-2', position === 0 && 'font-bold')}>
            {cell}
          </td>
        ))}
        <td className="py-2 text-right">
          <button
            type="button"
            aria-expanded={isOpen}
            className="whitespace-nowrap font-bold text-brand"
            onClick={() => setIsOpen((current) => !current)}
          >
            {actionLabel}
            <span aria-hidden="true" className="ml-1">
              {isOpen ? '▾' : '▸'}
            </span>
          </button>
        </td>
      </tr>
      {isOpen && (
        <tr>
          <td colSpan={cells.length + 1} className="border-l-[3px] border-brand bg-code-bg pb-3 pt-1">
            <div className="sticky left-0 w-[calc(100cqw-3px)] break-words px-3">{children}</div>
          </td>
        </tr>
      )}
    </>
  )
}
