import { type XCompetitor, XStage, XStageStatus } from '@/api/models/x'
import { cn } from '@/layout/utils/styles'
import { XReason } from '@/pages/x/components/common/x-reason'
import { X_PEOPLE_COLUMNS_CLASS_NAME } from '@/pages/x/components/competitor/people/x-people-class-names'
import { XPeopleSearch } from '@/pages/x/components/competitor/people/x-people-search'
import { XPersonRow } from '@/pages/x/components/competitor/people/x-person-row'
import {
  X_TABLE_CLASS_NAME,
  X_TABLE_HEADER_CLASS_NAME,
} from '@/pages/x/components/competitor/x-table-class-names'
import { useXRound } from '@/pages/x/contexts/x-round-context'
import { isXOldSample } from '@/pages/x/utils/x-missing-reason'
import { rankXRepresentatives, X_PEOPLE_LIMIT } from '@/pages/x/utils/x-people'

type XPeopleSectionProps = {
  competitor: XCompetitor
}

export function XPeopleSection({ competitor }: XPeopleSectionProps) {
  const { round } = useXRound()
  const { representatives, representativeSearch, limits } = competitor
  const isDone = competitor.stages[XStage.PEOPLE] === XStageStatus.DONE
  const isReasonRecorded = limits.missing.some((item) => item.field === 'representatives')
  const isNotRead = isXOldSample(round) && !isDone && representatives.length === 0

  return (
    <section aria-label="Quem fala pela empresa" className="grid gap-3">
      <h3 className="text-base font-bold">
        Quem fala pela empresa ({representatives.length})
      </h3>
      {!isDone && !isNotRead && (
        <p className="text-ink-2">A procura por pessoas não terminou</p>
      )}
      {(isReasonRecorded || isNotRead) && <XReason field="representatives" limits={limits} />}
      {representatives.length >= X_PEOPLE_LIMIT && (
        <p>Teto de {X_PEOPLE_LIMIT} atingido: pode haver mais</p>
      )}
      {isDone && representatives.length === 0 && (
        <XPeopleSearch search={representativeSearch} />
      )}
      {representatives.length > 0 && (
        <div className={X_TABLE_CLASS_NAME}>
          <div aria-hidden className={cn(X_TABLE_HEADER_CLASS_NAME, X_PEOPLE_COLUMNS_CLASS_NAME)}>
            <span>Pessoa</span>
            <span>Assunto</span>
            <span>Melhor post</span>
            <span>Interações</span>
          </div>
          <ul aria-label="Pessoas">
            {rankXRepresentatives(representatives).map((person) => (
              <XPersonRow key={person.handle} person={person} />
            ))}
          </ul>
        </div>
      )}
    </section>
  )
}
