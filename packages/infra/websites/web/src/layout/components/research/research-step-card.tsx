import type { ReactNode } from 'react'
import { cn } from '@/layout/utils/styles'

const RESEARCH_CHIP_CLASS_NAME = 'rounded-full px-2 py-0.5 text-xs font-bold'

const RESEARCH_CHIP_TONE_CLASS_NAMES = {
  pending: 'bg-[#fffaf1] text-attention',
  done: 'bg-support-soft text-support',
}

export type ResearchStepState = 'blocked' | 'not-done' | 'partial' | 'done' | 'outdated' | 'loading' | 'unavailable'

const STEP_STATE_LABELS: Record<Exclude<ResearchStepState, 'loading'>, string> = {
  blocked: 'Bloqueado',
  'not-done': 'Não feito',
  partial: 'Parcial',
  done: 'Feito',
  outdated: 'Desatualizado',
  unavailable: 'Indisponível',
}

const STEP_STATE_CLASS_NAMES: Record<Exclude<ResearchStepState, 'loading'>, string> = {
  blocked: RESEARCH_CHIP_TONE_CLASS_NAMES.pending,
  'not-done': RESEARCH_CHIP_TONE_CLASS_NAMES.pending,
  partial: RESEARCH_CHIP_TONE_CLASS_NAMES.pending,
  done: RESEARCH_CHIP_TONE_CLASS_NAMES.done,
  outdated: RESEARCH_CHIP_TONE_CLASS_NAMES.pending,
  unavailable: RESEARCH_CHIP_TONE_CLASS_NAMES.pending,
}

type ResearchStepCardProps = {
  title: string
  state: ResearchStepState
  isNextStep: boolean
  children: ReactNode
}

export function ResearchStepCard({ title, state, isNextStep, children }: ResearchStepCardProps) {
  return (
    <div role="group" aria-label={title} data-estado={state} className="grid gap-1.5 rounded-2 border border-line p-3">
      <div className="flex flex-wrap items-center gap-2">
        <h3 className="text-[14px] font-bold">{title}</h3>
        {state !== 'loading' && (
          <span className={cn(RESEARCH_CHIP_CLASS_NAME, STEP_STATE_CLASS_NAMES[state])}>{STEP_STATE_LABELS[state]}</span>
        )}
        {isNextStep && <span className="text-xs font-bold text-brand">Próximo passo</span>}
      </div>
      {children}
    </div>
  )
}
