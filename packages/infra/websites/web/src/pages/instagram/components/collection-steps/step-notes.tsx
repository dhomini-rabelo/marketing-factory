import { COLLECTION_LIMITS, type CollectionStep } from '@/pages/instagram/utils/collection-steps'
import type { StepProgressSummary } from '@/pages/instagram/utils/step-progress'

type StepNotesProps = {
  step: CollectionStep
  summary: StepProgressSummary | null
}

export function StepNotes({ step, summary }: StepNotesProps) {
  const details = [
    { term: 'O que entrega', description: step.delivers },
    { term: 'Passe à próxima quando', description: step.moveOnWhen },
    { term: 'O que levar', description: step.carry },
  ]
  const missing = summary?.missing ?? []

  return (
    <>
      <p className="text-[13px] text-ink-2">{step.summary}</p>
      {summary && <p className="text-[13px] font-semibold">{summary.usage}</p>}
      {summary?.awaitingSummary && (
        <p className="text-[13px] font-semibold text-attention">{summary.awaitingSummary}</p>
      )}
      <dl className="grid gap-2 text-[13px]">
        {missing.length > 0 && (
          <div>
            <dt className="text-[11px] font-bold uppercase text-ink-3">O que falta no {step.destination}</dt>
            <dd className="break-words text-ink-2">
              <ul className="max-h-48 overflow-auto">
                {missing.map(({ part, reason }) => (
                  <li key={`${part}-${reason}`}>
                    {part}: {reason}
                  </li>
                ))}
              </ul>
            </dd>
          </div>
        )}
        {details.map(({ term, description }) => (
          <div key={term}>
            <dt className="text-[11px] font-bold uppercase text-ink-3">{term}</dt>
            <dd className="text-ink-2">{description}</dd>
          </div>
        ))}
      </dl>
      <p className="text-[12.5px] text-ink-2">{COLLECTION_LIMITS}</p>
    </>
  )
}
