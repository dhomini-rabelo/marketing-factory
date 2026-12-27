import type { XCompetitor } from '@/api/models/x'
import { XPeoplePart } from '@/pages/x/components/chapters/people/x-people-part'
import { XPeopleStatus } from '@/pages/x/components/chapters/people/x-people-status'

type XPeopleSearchesProps = {
  competitors: XCompetitor[]
}

export function XPeopleSearches({ competitors }: XPeopleSearchesProps) {
  return (
    <XPeoplePart part="searches" title="Procuramos e não achamos" note="Buscas e perfis abertos">
      {competitors.map((competitor) => (
        <div key={competitor.name} className="grid gap-1.5 rounded-3 bg-card p-3.5 shadow-1">
          <h4 className="font-bold">Como procuramos em {competitor.name}</h4>
          <XPeopleStatus competitor={competitor} isInsideCard />
        </div>
      ))}
    </XPeoplePart>
  )
}
