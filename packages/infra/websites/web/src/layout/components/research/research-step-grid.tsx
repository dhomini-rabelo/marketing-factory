import type { ReactNode } from 'react'

export function ResearchStepGrid({ children }: { children: ReactNode }) {
  return (
    <div className="grid grid-cols-2 items-start gap-3 max-[819px]:grid-cols-1 [&>*:only-child]:col-span-full">
      {children}
    </div>
  )
}
