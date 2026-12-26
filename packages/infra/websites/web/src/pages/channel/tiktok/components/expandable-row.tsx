import { useState, type ReactNode } from 'react'
import { cn } from '@/layout/utils/styles'

type ExpandableRowProps = {
  label: string
  cells: ReactNode[]
  actionLabel?: string
  children: ReactNode
}

export function ExpandableRow({ label, cells, actionLabel, children }: ExpandableRowProps) {
  const [isOpen, setIsOpen] = useState(false)

  return (
    <>
      <tr
        className={cn('cursor-pointer border-t border-line hover:bg-code-bg', isOpen && 'bg-code-bg')}
        onClick={() => setIsOpen((current) => !current)}
      >
        {cells.map((cell, index) => (
          <td key={index} className="py-2 pr-2 align-top">
            {cell}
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
          <td colSpan={cells.length + 1} className="border-l-[3px] border-brand px-3 pb-3 pt-1">
            {children}
          </td>
        </tr>
      )}
    </>
  )
}
