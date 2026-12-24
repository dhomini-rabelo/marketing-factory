import { useState, type ReactNode } from 'react'
import { cn } from '@/layout/utils/styles'

type ExpandableRowProps = {
  cells: ReactNode[]
  children: ReactNode
}

export function ExpandableRow({ cells, children }: ExpandableRowProps) {
  const [isOpen, setIsOpen] = useState(false)

  return (
    <>
      <tr className="border-t border-line align-top">
        {cells.map((cell, position) => (
          <td key={position} className={cn('break-words py-1.5 pr-2', position === 0 && 'font-bold')}>
            {cell}
          </td>
        ))}
        <td className="py-1.5 text-right">
          <button type="button" aria-expanded={isOpen} className="font-semibold text-brand" onClick={() => setIsOpen((current) => !current)}>
            {isOpen ? 'fechar' : 'abrir'}
          </button>
        </td>
      </tr>
      {isOpen && (
        <tr>
          <td colSpan={cells.length + 1} className="break-words pb-3 pl-4">
            {children}
          </td>
        </tr>
      )}
    </>
  )
}
