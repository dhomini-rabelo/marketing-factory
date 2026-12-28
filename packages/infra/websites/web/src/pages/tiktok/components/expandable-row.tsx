import { useState, type ReactNode } from 'react'
import { cn } from '@/layout/utils/styles'

type SpannedCell = { content: ReactNode; span: number }

type ExpandableRowProps = {
  label: string
  cells: (ReactNode | SpannedCell)[]
  actionLabel?: string
  children: ReactNode
}

function isSpanned(cell: ReactNode | SpannedCell): cell is SpannedCell {
  return typeof cell === 'object' && cell !== null && 'span' in cell
}

export function ExpandableRow({ label, cells, actionLabel, children }: ExpandableRowProps) {
  const [isOpen, setIsOpen] = useState(false)
  const columnCount = cells.reduce<number>((total, cell) => total + (isSpanned(cell) ? cell.span : 1), 1)

  return (
    <>
      <tr
        className={cn('cursor-pointer border-t border-line hover:bg-code-bg', isOpen && 'bg-code-bg')}
        onClick={() => setIsOpen((current) => !current)}
      >
        {cells.map((cell, index) => (
          <td key={index} colSpan={isSpanned(cell) ? cell.span : undefined} className="py-2 pr-2 align-top">
            {isSpanned(cell) ? cell.content : cell}
          </td>
        ))}
        <td className="py-2 text-right align-top">
          <button type="button" aria-label={label} aria-expanded={isOpen} className="whitespace-nowrap px-1 font-bold text-brand">
            {actionLabel && <span className="mr-1 text-[12px]">{actionLabel}</span>}
            {isOpen ? '▾' : '▸'}
          </button>
        </td>
      </tr>
      {isOpen && (
        <tr className="bg-code-bg">
          <td colSpan={columnCount} className="border-l-[3px] border-brand px-3 pb-3 pt-1">
            {children}
          </td>
        </tr>
      )}
    </>
  )
}
