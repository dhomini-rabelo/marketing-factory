import { useState, type ReactNode } from 'react'
import { EvidenceStack, type OpenEvidence } from '@/pages/channel/tiktok/components/shared/evidence-stack'

export type OpenRow = { id: string; cells: ReactNode[]; evidences: OpenEvidence[] }

export function OpenTableRow({ row }: { row: OpenRow }) {
  const [isOpen, setIsOpen] = useState(false)

  return (
    <>
      <tr className="border-t border-line align-top">
        {row.cells.map((cell, index) => (
          <td key={index} className={index === 0 ? 'py-1.5 pr-2 font-bold' : 'py-1.5 pr-2'}>
            {cell}
          </td>
        ))}
        <td className="py-1.5">
          <button
            type="button"
            aria-expanded={isOpen}
            className="font-semibold text-brand"
            onClick={() => setIsOpen((current) => !current)}
          >
            {isOpen ? 'fechar' : 'ver fonte'}
          </button>
        </td>
      </tr>
      {isOpen && (
        <tr>
          <td colSpan={row.cells.length + 1} className="pb-2 pl-4">
            <EvidenceStack evidences={row.evidences} />
          </td>
        </tr>
      )}
    </>
  )
}
