import { formatMetric } from '@/pages/channel/linkedin/utils/calculos'
import { describeNewsletterFrequency, describeNewsletterStatus } from '@/pages/channel/linkedin/utils/calculos-newsletter'
import type { CompetitorEntry } from '@/pages/channel/linkedin/utils/competitor-entries'
import { CELL_CLASS, NUMBER_CELL_CLASS } from '@/pages/seo/utils/table-styles'

const NO_VALUE = '—'

type NewsletterOverviewRowProps = {
  entry: CompetitorEntry
}

export function NewsletterOverviewRow({ entry }: NewsletterOverviewRowProps) {
  const { newsletter } = entry.data
  const first = newsletter?.status === 'has' ? newsletter.items[0] : undefined

  return (
    <tr data-competitor={entry.label}>
      <td className={`${CELL_CLASS} font-semibold`}>{entry.label}</td>
      <td className={`${CELL_CLASS} font-semibold`}>{describeNewsletterStatus(newsletter)}</td>
      <td className={CELL_CLASS}>{describeNewsletterFrequency(newsletter)}</td>
      <td className={NUMBER_CELL_CLASS}>{first ? formatMetric(first.subscribers) : NO_VALUE}</td>
      <td className={NUMBER_CELL_CLASS}>{first ? first.editions.length : NO_VALUE}</td>
    </tr>
  )
}
