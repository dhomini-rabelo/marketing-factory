import { X_EMPTY_CARD_CLASS_NAME } from '@/pages/x/components/competitor/x-table-class-names'
import { type XCompetitor, XStage, XStageStatus } from '@/api/models/x'
import { cn } from '@/layout/utils/styles'
import { XReason } from '@/pages/x/components/common/x-reason'
import { XPeopleSearch } from '@/pages/x/components/competitor/people/x-people-search'
import { useXRound } from '@/pages/x/contexts/x-round-context'
import { isXOldSample } from '@/pages/x/utils/x-missing-reason'
import { hasXPeople, isXPeopleSearchPending } from '@/pages/x/utils/x-people'

type XPeopleStatusProps = {
  competitor: XCompetitor
  isInsideCard?: boolean
}

export function XPeopleStatus({ competitor, isInsideCard = false }: XPeopleStatusProps) {
  const { round } = useXRound()
  const { name, representativeSearch, limits } = competitor
  const stage = competitor.stages[XStage.PEOPLE]
  const isDone = stage === XStageStatus.DONE
  const hasSearched =
    representativeSearch.queries.length > 0 || representativeSearch.profilesOpened > 0
  const isPending = isXPeopleSearchPending(competitor)
  const isReasonShown =
    !isPending && limits.missing.some((item) => item.field === 'representatives')

  const drawsCard = !isInsideCard && !hasXPeople(competitor)

  if (isXOldSample(round) && !isDone && !hasXPeople(competitor)) {
    return <XReason field="representatives" limits={limits} isCard={drawsCard} />
  }

  return (
    <div className={cn('grid gap-1.5', drawsCard && X_EMPTY_CARD_CLASS_NAME)}>
      {isPending && (
        <>
          <p>A procura por pessoas de {name} ainda não começou.</p>
          <p className="text-ink-2">
            Ainda não sabemos quem fala por essa empresa. Isso não quer dizer que não haja
            ninguém.
          </p>
        </>
      )}
      {stage === XStageStatus.INTERRUPTED && (
        <p className="text-ink-2">A procura por pessoas não terminou</p>
      )}
      {stage === XStageStatus.INTERRUPTED && !hasXPeople(competitor) && (
        <p className="text-ink-2">
          Parou antes de gravar alguém de {name}. Não dá para dizer que não há ninguém.
        </p>
      )}
      {isDone && !hasXPeople(competitor) && <p>Nenhuma pessoa com vínculo comprovado</p>}
      {isReasonShown && <XReason field="representatives" limits={limits} />}
      {(isDone || hasSearched) && <XPeopleSearch search={representativeSearch} />}
    </div>
  )
}
