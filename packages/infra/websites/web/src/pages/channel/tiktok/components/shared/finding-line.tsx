import type { ReactNode } from 'react'

export function FindingLine({ children }: { children: ReactNode }) {
  return <p className="text-[15px] font-semibold leading-snug">{children}</p>
}
