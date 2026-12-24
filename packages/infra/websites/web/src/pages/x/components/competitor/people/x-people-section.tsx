import { type XCompetitor, XStage, XStageStatus } from '@/api/models/x'
import { XReason } from '@/pages/x/components/common/x-reason'
import { XPeopleSearch } from '@/pages/x/components/competitor/people/x-people-search'
import { XPersonRow } from '@/pages/x/components/competitor/people/x-person-row'
import { rankXRepresentatives, X_PEOPLE_LIMIT } from '@/pages/x/utils/x-people'

type XPeopleSectionProps = {
  competitor: XCompetitor
}

export function XPeopleSection({ competitor }: XPeopleSectionProps) {
  const { representatives, representativeSearch, limits } = competitor
  const isDone = competitor.stages[XStage.PEOPLE] === XStageStatus.DONE
  const isReasonRecorded = limits.missing.some((item) => item.field === 'representatives')

  return (
    <section aria-label="Quem fala pela empresa" className="grid gap-3">
      <h3 className="text-base font-bold">
        Quem fala pela empresa ({representatives.length})
      </h3>
      {!isDone && <p className="text-ink-2">A procura por pessoas não terminou</p>}
      {isReasonRecorded && <XReason field="representatives" limits={limits} />}
      {representatives.length >= X_PEOPLE_LIMIT && (
        <p>Teto de {X_PEOPLE_LIMIT} atingido: pode haver mais</p>
      )}
      {isDone && representatives.length === 0 && (
        <XPeopleSearch search={representativeSearch} />
      )}
      {representatives.length > 0 && (
        <ul aria-label="Pessoas" className="grid items-start gap-3 md:grid-cols-2">
          {rankXRepresentatives(representatives).map((person) => (
            <XPersonRow key={person.handle} person={person} />
          ))}
        </ul>
      )}
    </section>
  )
}
