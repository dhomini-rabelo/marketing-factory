import type { RefObject } from 'react'
import type { InstagramMissingPart } from '@/api/models/instagram'
import { cn } from '@/layout/utils/styles'
import type { CollectionStep } from '@/pages/instagram/utils/collection-steps'

type StepDetailsProps = {
  step: CollectionStep
  prompt: string
  isLocked: boolean
  missing: InstagramMissingPart[]
  promptRef: RefObject<HTMLPreElement | null>
}

export function StepDetails({ step, prompt, isLocked, missing, promptRef }: StepDetailsProps) {
  const details = [
    { term: 'O que entrega', description: step.delivers },
    { term: 'Passe à próxima quando', description: step.moveOnWhen },
    { term: 'O que levar', description: step.carry },
  ]

  return (
    <div className="grid gap-2.5 rounded-3 bg-card p-4 shadow-1">
      <h4 className="text-[13px] font-bold">
        Etapa {step.number}: {step.title}
      </h4>
      <div className="grid grid-cols-2 items-start gap-4 max-xl:grid-cols-[minmax(0,1fr)]">
        <dl className="grid gap-2 text-[13px]">
          {details.map(({ term, description }) => (
            <div key={term}>
              <dt className="text-[11px] font-bold uppercase text-ink-3">{term}</dt>
              <dd className="text-ink-2">{description}</dd>
            </div>
          ))}
          {missing.length > 0 && (
            <div>
              <dt className="text-[11px] font-bold uppercase text-ink-3">
                O que falta no {step.destination}
              </dt>
              <dd className="text-ink-2">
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
        </dl>
        <pre
          ref={promptRef}
          aria-hidden={isLocked}
          className={cn(
            'max-h-80 min-w-0 whitespace-pre-wrap break-words rounded-1 bg-code-bg px-3 py-2.5 font-mono text-xs leading-[1.55]',
            isLocked
              ? 'select-none overflow-hidden text-ink-3 blur-[1.4px]'
              : 'overflow-auto text-code-text',
          )}
        >
          {prompt}
        </pre>
      </div>
    </div>
  )
}
