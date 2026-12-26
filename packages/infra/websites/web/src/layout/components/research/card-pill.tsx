import type { ReactNode } from 'react'

export function CardPill({ children }: { children: ReactNode }) {
  return <span className="inline-block rounded-full bg-ink px-2.5 py-0.5 text-[11.5px] font-bold text-card">{children}</span>
}
