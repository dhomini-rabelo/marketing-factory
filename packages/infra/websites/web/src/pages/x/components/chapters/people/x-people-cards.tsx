import { type XCompetitor, XStage, XStageStatus } from '@/api/models/x'
import { XPeoplePart } from '@/pages/x/components/chapters/people/x-people-part'
import { XPersonCard } from '@/pages/x/components/chapters/people/x-person-card'
import { rankXRepresentatives, X_PEOPLE_LIMIT } from '@/pages/x/utils/x-people'

type XPeopleCardsProps = {
  competitors: XCompetitor[]
  hasManyCompanies: boolean
}

export function XPeopleCards({ competitors, hasManyCompanies }: XPeopleCardsProps) {
  return (
    <XPeoplePart part="who" title="Quem são" note="Só entra quem tem vínculo comprovado">
      {competitors.map((competitor) => (
        <div key={competitor.name} className="grid grid-cols-[minmax(0,1fr)] gap-2">
          <h4 className="font-bold">
            {competitor.name} ({competitor.representatives.length})
          </h4>
          {competitor.stages[XStage.PEOPLE] !== XStageStatus.DONE && (
            <p className="text-attention">
              A procura por pessoas não terminou: pode haver mais
            </p>
          )}
          {competitor.representatives.length >= X_PEOPLE_LIMIT && (
            <p>Teto de {X_PEOPLE_LIMIT} atingido: pode haver mais</p>
          )}
          <ul
            aria-label={`Pessoas de ${competitor.name}`}
            className="grid grid-cols-[minmax(0,1fr)] gap-3 sm:grid-cols-2"
          >
            {rankXRepresentatives(competitor.representatives).map((person) => (
              <XPersonCard
                key={person.handle}
                person={person}
                hasManyCompanies={hasManyCompanies}
              />
            ))}
          </ul>
        </div>
      ))}
    </XPeoplePart>
  )
}
