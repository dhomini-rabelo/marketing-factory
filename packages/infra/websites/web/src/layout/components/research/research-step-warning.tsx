import type { ReactNode } from 'react'

export function ResearchStepWarning({ children }: { children: ReactNode }) {
  return <p className="text-[13px] font-semibold text-attention">{children}</p>
}
