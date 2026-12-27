import { useState } from 'react'
import type { InstagramCreator } from '@/api/models/instagram'
import { CreatorAccountCell } from '@/pages/instagram/components/creators/creator-account-cell'
import { CreatorDetails } from '@/pages/instagram/components/creators/creator-details'
import { CREATOR_DATA_COLUMNS } from '@/pages/instagram/utils/creator-columns'
import type { CreatorGroup } from '@/pages/instagram/utils/creators'

type CreatorRowProps = {
  creator: InstagramCreator
  group: CreatorGroup
}

export function CreatorRow({ creator, group }: CreatorRowProps) {
  const [isOpen, setIsOpen] = useState(false)
  const columns = CREATOR_DATA_COLUMNS[group]

  return (
    <>
      <tr className="border-t border-line align-top max-md:block max-md:py-1.5">
        <td className="break-words py-1.5 pr-2 font-bold max-md:block max-md:py-0.5">
          <CreatorAccountCell creator={creator} />
          <button
            type="button"
            aria-expanded={isOpen}
            aria-label={`${isOpen ? 'fechar' : 'ver detalhe'}: @${creator.handle}`}
            className="block text-[11.5px] font-semibold text-brand"
            onClick={() => setIsOpen(!isOpen)}
          >
            {isOpen ? 'fechar ▾' : 'detalhe ▸'}
          </button>
        </td>
        {columns.map((column) => (
          <td key={column.label} className="break-words py-1.5 pr-2 max-md:block max-md:py-0.5">
            <span className="mr-1.5 text-[10.5px] font-bold uppercase text-ink-3 md:hidden">
              {column.label}
            </span>
            {column.read(creator)}
          </td>
        ))}
      </tr>
      {isOpen && (
        <tr className="max-md:block">
          <td colSpan={columns.length + 1} className="pb-2 max-md:block">
            <CreatorDetails creator={creator} />
          </td>
        </tr>
      )}
    </>
  )
}
