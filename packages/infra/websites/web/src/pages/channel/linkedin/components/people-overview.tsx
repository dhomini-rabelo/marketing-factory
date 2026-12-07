import type { CompetitorEntry } from '@/pages/channel/linkedin/utils/competitor-entries'
import { PeopleOverviewRow } from '@/pages/channel/linkedin/components/people-overview-row'
import { OverviewSection } from '@/pages/seo/components/overview/overview-section'
import { HEAD_CELL_CLASS, NUMBER_HEAD_CELL_CLASS } from '@/pages/seo/utils/table-styles'

type PeopleOverviewProps = {
  entries: CompetitorEntry[]
}

export function PeopleOverview({ entries }: PeopleOverviewProps) {
  return (
    <OverviewSection position={2} title="Pessoas, lado a lado" note="quem comenta e quem da empresa engaja, da amostra de comentários lida">
      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-[13px]">
          <thead>
            <tr>
              <th scope="col" className={HEAD_CELL_CLASS}>Concorrente</th>
              <th scope="col" className={NUMBER_HEAD_CELL_CLASS}>Seguidores</th>
              <th scope="col" className={NUMBER_HEAD_CELL_CLASS}>Comentários lidos</th>
              <th scope="col" className={HEAD_CELL_CLASS}>Cargo que mais comenta</th>
              <th scope="col" className={HEAD_CELL_CLASS}>Representantes que engajam</th>
              <th scope="col" className={NUMBER_HEAD_CELL_CLASS}>Perfis lidos</th>
            </tr>
          </thead>
          <tbody>
            {entries.map((entry) => (
              <PeopleOverviewRow key={entry.key} entry={entry} />
            ))}
          </tbody>
        </table>
      </div>
    </OverviewSection>
  )
}
