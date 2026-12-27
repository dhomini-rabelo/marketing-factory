import { TiktokQueryStatus } from '@/api/models/tiktok-round-data'
import { describeAbsence } from '@/pages/channel/tiktok/components/chapters/summary/describe-absence'
import { useTiktokRound } from '@/pages/channel/tiktok/contexts/tiktok-round-context'

export function RoundGaps() {
  const { round } = useTiktokRound()
  const { notCollected, queries } = round.data
  const unseen = queries.filter((query) => query.status === TiktokQueryStatus.NOT_SEEN)
  const isComplete = notCollected.length + unseen.length + round.missingQueries.length === 0

  return (
    <div className="grid content-start gap-1.5 border-l border-line pl-6">
      <h3 className="text-[13px] font-bold">Não coletado</h3>
      {isComplete && <p className="text-[12.5px] text-ink-2">nada ficou sem coletar</p>}
      <ul className="grid gap-1 text-[12.5px]">
        {notCollected.map(({ item, reason }, index) => (
          <li key={`${item}-${index}`}>
            <b>{item}:</b> <span className="text-ink-2">{describeAbsence(reason)}</span>
          </li>
        ))}
        {unseen.map(({ number, reason }) => (
          <li key={number}>
            <b>Consulta {number}:</b> <span className="text-ink-2">{describeAbsence(reason ?? 'sem motivo anotado')}</span>
          </li>
        ))}
      </ul>
      {round.missingQueries.length > 0 && (
        <p className="text-[12.5px]">
          <b>Consultas que faltam:</b> {round.missingQueries.join(', ')}
        </p>
      )}
    </div>
  )
}
