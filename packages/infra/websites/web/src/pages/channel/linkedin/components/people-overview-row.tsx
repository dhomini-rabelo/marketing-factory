import type { CompetitorEntry } from '@/pages/channel/linkedin/utils/competitor-entries'
import { formatMetric } from '@/pages/channel/linkedin/utils/calculos'
import {
  MAX_PROFILES_READ,
  countOpenedProfiles,
  describeRepresentatives,
  describeTopRole,
} from '@/pages/channel/linkedin/utils/calculos-pessoas'
import { CELL_CLASS, NUMBER_CELL_CLASS } from '@/pages/seo/utils/table-styles'

const NOT_COLLECTED = 'pessoas não coletadas'

type PeopleOverviewRowProps = {
  entry: CompetitorEntry
}

export function PeopleOverviewRow({ entry }: PeopleOverviewRowProps) {
  const { people, followers } = entry.data

  return (
    <tr data-competitor={entry.label}>
      <td className={`${CELL_CLASS} font-semibold`}>{entry.label}</td>
      <td className={NUMBER_CELL_CLASS}>{formatMetric(followers)}</td>
      <td className={NUMBER_CELL_CLASS}>{people ? people.sample.commentsRead : NOT_COLLECTED}</td>
      <td className={CELL_CLASS}>{people ? describeTopRole(people) : NOT_COLLECTED}</td>
      <td className={CELL_CLASS}>{people ? describeRepresentatives(people) : NOT_COLLECTED}</td>
      <td className={NUMBER_CELL_CLASS}>{people ? `${countOpenedProfiles(people)} de ${MAX_PROFILES_READ}` : NOT_COLLECTED}</td>
    </tr>
  )
}
