import type { ReactNode } from 'react'

export function ResearchStepInstruction({ children }: { children: ReactNode }) {
  return <p className="text-[13px] text-ink-2">{children}</p>
}
