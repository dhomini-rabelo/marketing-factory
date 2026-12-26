import type { ReactNode } from 'react'
import { cn } from '@/layout/utils/styles'
import type { ConfidenceLevel } from '@/pages/reddit/utils/research-view'

type ChipVariant = ConfidenceLevel | 'hipótese'

type ResearchChipProps = {
  variant: ChipVariant
  children: ReactNode
}

const FACT_CLASS = 'border-transparent bg-support-soft text-support'
const HYPOTHESIS_CLASS = 'border-dashed border-attention text-attention'

const VARIANT_CLASSES: Record<ChipVariant, string> = {
  forte: FACT_CLASS,
  média: HYPOTHESIS_CLASS,
  fraca: HYPOTHESIS_CLASS,
  hipótese: HYPOTHESIS_CLASS,
}

export function ResearchChip({ variant, children }: ResearchChipProps) {
  return (
    <span
      data-variant={variant}
      className={cn('inline-block rounded-full border px-2 py-px text-[11px] font-bold whitespace-nowrap', VARIANT_CLASSES[variant])}
    >
      {children}
    </span>
  )
}
