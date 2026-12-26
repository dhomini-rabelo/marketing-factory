import { NewsletterOverviewRow } from '@/pages/channel/linkedin/components/newsletter-overview-row'
import type { CompetitorEntry } from '@/pages/channel/linkedin/utils/competitor-entries'
import { OverviewSection } from '@/pages/seo/components/overview/overview-section'
import { HEAD_CELL_CLASS, NUMBER_HEAD_CELL_CLASS } from '@/pages/seo/utils/table-styles'

type NewsletterOverviewProps = {
  entries: CompetitorEntry[]
}

export function NewsletterOverview({ entries }: NewsletterOverviewProps) {
  return (
    <OverviewSection position={3} title="Newsletter, lado a lado" note="sim, não ou não apareceu, e a frequência que a página declara">
      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-[13px]">
          <thead>
            <tr>
              <th scope="col" className={HEAD_CELL_CLASS}>Concorrente</th>
              <th scope="col" className={HEAD_CELL_CLASS}>Newsletter</th>
              <th scope="col" className={HEAD_CELL_CLASS}>Frequência</th>
              <th scope="col" className={NUMBER_HEAD_CELL_CLASS}>Assinantes</th>
              <th scope="col" className={NUMBER_HEAD_CELL_CLASS}>Edições lidas</th>
            </tr>
          </thead>
          <tbody>
            {entries.map((entry) => (
              <NewsletterOverviewRow key={entry.key} entry={entry} />
            ))}
          </tbody>
        </table>
      </div>
    </OverviewSection>
  )
}
