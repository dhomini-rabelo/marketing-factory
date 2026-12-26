import type { ReactNode } from 'react'
import { cn } from '@/layout/utils/styles'

type AnalysisStateMessageProps = {
  state: string
  tone: 'attention' | 'neutral'
  role?: 'status' | 'alert'
  children: ReactNode
}

export function AnalysisStateMessage({ state, tone, role, children }: AnalysisStateMessageProps) {
  return (
    <div
      data-estado={state}
      role={role}
      className={cn(
        'flex flex-wrap items-center gap-3 rounded-2 border border-dashed px-3.5 py-2.5 text-[13px]',
        tone === 'attention' ? 'border-[#d9b36a] bg-[#fffaf1] text-attention' : 'border-line bg-page text-ink-3',
      )}
    >
      {children}
    </div>
  )
}
