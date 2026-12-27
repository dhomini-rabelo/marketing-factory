import { useId, useRef, useState } from 'react'
import { CopyButton } from '@/layout/components/common/copy-button/copy-button'
import { cn } from '@/layout/utils/styles'
import { StepDetails } from '@/pages/instagram/components/collection-steps/step-details'
import type { CollectionStep } from '@/pages/instagram/utils/collection-steps'
import { StepSituation, type StepProgressSummary } from '@/pages/instagram/utils/step-progress'

const SITUATION_LABELS: Record<StepSituation, string> = {
  [StepSituation.SAVED]: '✓ Gravou',
  [StepSituation.SAVED_WHAT_FITS]: '✓ Gravou o que o app guarda',
  [StepSituation.STOPPED]: 'Parou no meio',
  [StepSituation.NEXT]: 'É a próxima',
}

const SITUATION_CLASSES: Record<StepSituation, string> = {
  [StepSituation.SAVED]: 'bg-ink text-card',
  [StepSituation.SAVED_WHAT_FITS]: 'bg-ink text-card',
  [StepSituation.STOPPED]: 'border border-attention text-attention',
  [StepSituation.NEXT]: 'border border-brand text-brand',
}

type StepCardProps = {
  step: CollectionStep
  prompt: string
  isLocked: boolean
  situations: StepSituation[]
  summary: StepProgressSummary | null
}

export function StepCard({ step, prompt, isLocked, situations, summary }: StepCardProps) {
  const promptRef = useRef<HTMLPreElement>(null)
  const detailsId = useId()
  const [isOpen, setIsOpen] = useState(false)

  return (
    <>
      <section
        aria-label={`Etapa ${step.number}: ${step.destination}`}
        className={cn(
          'flex min-w-0 items-center gap-3 rounded-3 p-3 max-xl:flex-col max-xl:items-stretch max-xl:gap-2 max-xl:p-2.5',
          isLocked ? 'border border-dashed border-field-border bg-code-bg' : 'bg-card shadow-2',
        )}
      >
        <div className="grid min-w-0 flex-1 content-start justify-items-start gap-1">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
            <span className="grid size-6 place-items-center rounded-[8px] bg-bg text-[13px] font-bold">
              {step.number}
            </span>
            <span className="rounded-full bg-brand px-2 py-0.5 text-[11px] font-bold text-on-brand">
              Cole no {step.destination}
            </span>
            <h3 className="text-[14px] font-bold">{step.title}</h3>
            {situations.map((situation) => (
              <span
                key={situation}
                className={cn(
                  'whitespace-nowrap rounded-full px-2 py-0.5 text-[10.5px] font-bold',
                  SITUATION_CLASSES[situation],
                )}
              >
                {SITUATION_LABELS[situation]}
              </span>
            ))}
          </div>
          <p className="text-[12.5px] leading-snug text-ink-2">{step.summary}</p>
          {summary && (
            <div className="grid gap-0.5 text-[12px] leading-snug">
              <p className="font-semibold">{summary.usage}</p>
              {summary.awaitingSummary && (
                <p className="font-semibold text-attention">{summary.awaitingSummary}</p>
              )}
              {summary.missingSummary && (
                <p className="line-clamp-3 break-words text-ink-2">{summary.missingSummary}</p>
              )}
            </div>
          )}
          <button
            type="button"
            aria-expanded={isOpen}
            aria-controls={detailsId}
            className="text-left text-[12px] font-bold text-brand"
            onClick={() => setIsOpen(!isOpen)}
          >
            {isOpen ? '▾ Fechar detalhes' : '▸ Ver prompt e detalhes'}
          </button>
        </div>
        <div className="w-[230px] shrink-0 max-xl:w-full [&>div]:mt-0">
          {isLocked ? (
            <button
              type="button"
              disabled
              className="w-full cursor-not-allowed rounded-2 bg-line p-[11px] text-sm font-bold leading-tight text-ink-3"
            >
              Marque o aviso para copiar o {step.number}
            </button>
          ) : (
            <CopyButton
              textToCopy={prompt}
              selectableRef={promptRef}
              label={`Copiar prompt ${step.number}`}
              variant={step.number === 1 ? 'primary' : 'secondary'}
              onCopyFailed={() => setIsOpen(true)}
            />
          )}
        </div>
      </section>
      <div id={detailsId} className={cn('order-last col-span-2', !isOpen && 'hidden')}>
        <StepDetails
          step={step}
          prompt={prompt}
          isLocked={isLocked}
          missing={summary?.missing ?? []}
          promptRef={promptRef}
        />
      </div>
    </>
  )
}
