import { useState, type ReactNode } from 'react'
import { cn } from '@/layout/utils/styles'

type ExpandableRowProps = {
  cells: ReactNode[]
  actionLabel?: string
  stackedLabels?: (string | null)[]
  children: ReactNode
}

export function ExpandableRow({
  cells,
  actionLabel = 'fonte',
  stackedLabels,
  children,
}: ExpandableRowProps) {
  const [isOpen, setIsOpen] = useState(false)
  const isStacked = stackedLabels !== undefined

  return (
    <>
      <tr className={cn('border-t border-line align-top', isStacked && 'max-sm:block max-sm:py-1')}>
        {cells.map((cell, position) => (
          <td
            key={position}
            className={cn(
              'break-words py-2 pr-2',
              position === 0 && 'font-bold',
              isStacked && 'max-sm:block max-sm:py-1 max-sm:[&>p]:inline',
            )}
          >
            {stackedLabels?.[position] && (
              <span className="text-xs text-ink-3 sm:hidden">{stackedLabels[position]}: </span>
            )}
            {cell}
          </td>
        ))}
        <td className={cn('py-2 text-right', isStacked && 'max-sm:block max-sm:py-1 max-sm:text-left')}>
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
        <tr className={cn(isStacked && 'max-sm:block')}>
          <td
            colSpan={cells.length + 1}
            className={cn(
              'border-l-[3px] border-brand bg-code-bg pb-3 pt-1',
              isStacked && 'max-sm:block',
            )}
          >
            <div className="sticky left-0 w-[calc(100cqw-3px)] break-words px-3">{children}</div>
          </td>
        </tr>
      )}
    </>
  )
}
