import { scrollToSection } from '@/layout/utils/scroll-to-section'
import { XComparisonNumbers } from '@/pages/x/components/overview/x-comparison-numbers'
import { useXNavigation } from '@/pages/x/contexts/x-navigation-context'
import { useXRound } from '@/pages/x/contexts/x-round-context'
import { describeXAccountGap } from '@/pages/x/utils/x-account-gap'
import { X_CHAPTERS } from '@/pages/x/utils/x-chapters'
import type { MouseEvent } from 'react'

type XComparisonRowProps = {
  name: string
}

export function XComparisonRow({ name }: XComparisonRowProps) {
  const { round } = useXRound()
  const { selectCompany } = useXNavigation()
  const competitor = round.competitors.find((item) => item.name === name)
  const gap = describeXAccountGap(competitor)

  function open() {
    selectCompany(name)
    scrollToSection(X_CHAPTERS.companies.anchor)
  }

  function openFromRow(event: MouseEvent<HTMLTableRowElement>) {
    if (!(event.target as HTMLElement).closest('a, button')) {
      open()
    }
  }

  return (
    <tr
      onClick={openFromRow}
      className="cursor-pointer border-t border-line hover:bg-code-bg max-sm:block max-sm:py-2"
    >
      <th scope="row" className="px-3 py-2 text-left align-top max-sm:block">
        <button
          type="button"
          onClick={open}
          className="rounded-1 text-left font-semibold text-brand focus-visible:outline-2 focus-visible:outline-brand"
        >
          {name} →
        </button>
      </th>
      {competitor && !gap ? (
        <XComparisonNumbers competitor={competitor} />
      ) : (
        <td colSpan={7} className="px-3 py-2 text-ink-2 max-sm:block">
          {gap}
        </td>
      )}
    </tr>
  )
}
