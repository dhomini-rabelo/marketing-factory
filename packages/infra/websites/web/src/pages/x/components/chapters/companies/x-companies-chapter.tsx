import { XStageStatus } from '@/api/models/x'
import { XCompanyReading } from '@/pages/x/components/chapters/companies/x-company-reading'
import { XCompanySelector } from '@/pages/x/components/chapters/companies/x-company-selector'
import { XChapter } from '@/pages/x/components/chapters/x-chapter'
import { XPartState } from '@/pages/x/components/common/x-part-state'
import { useXNavigation } from '@/pages/x/contexts/x-navigation-context'
import { useXRound } from '@/pages/x/contexts/x-round-context'
import { X_WAITS_FOR_PILOT } from '@/pages/x/utils/x-round-state'

type XCompaniesChapterProps = {
  isWaitingForPilot?: boolean
}

export function XCompaniesChapter({ isWaitingForPilot = false }: XCompaniesChapterProps) {
  const { round } = useXRound()
  const { companyName } = useXNavigation()
  const names = round.expectedCompetitors.map(({ name }) => name)
  const findRead = (name: string) => round.competitors.find((item) => item.name === name)
  const selected =
    names.find((name) => name === companyName) ?? names.find((name) => findRead(name)) ?? names[0]

  if (selected === undefined) {
    return (
      <XChapter id="companies">
        <XPartState
          what="o que foi lido de cada empresa"
          stage={XStageStatus.NOT_STARTED}
          hasData={false}
        >
          {null}
        </XPartState>
      </XChapter>
    )
  }

  const competitor = findRead(selected)

  return (
    <XChapter id="companies" company={selected}>
      <XCompanySelector round={round} selected={selected} />
      <section
        key={selected}
        aria-label={selected}
        className="grid grid-cols-[minmax(0,1fr)] gap-5"
      >
        {competitor ? (
          <XCompanyReading competitor={competitor} />
        ) : (
          <p className="text-ink-2">
            {isWaitingForPilot ? X_WAITS_FOR_PILOT : `${selected} ainda não foi lida.`}
          </p>
        )}
      </section>
    </XChapter>
  )
}
