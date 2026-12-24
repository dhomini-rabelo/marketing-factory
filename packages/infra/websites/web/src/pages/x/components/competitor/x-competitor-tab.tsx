import { useXRound } from '@/pages/x/contexts/x-round-context'

type XCompetitorTabProps = {
  name: string
}

export function XCompetitorTab({ name }: XCompetitorTabProps) {
  const { round } = useXRound()
  const isSaved = round.competitors.some((competitor) => competitor.name === name)

  return (
    <section aria-label={name}>
      <h2 className="text-lg font-bold">{name}</h2>
      {!isSaved && <p className="mt-2 text-ink-2">Ainda não coletado</p>}
    </section>
  )
}
