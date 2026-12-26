import type { ReactNode } from 'react'

export function ResearchPromptPanel({ children }: { children: ReactNode }) {
  return (
    <section aria-label="Status da pesquisa e próximo passo" className="grid gap-2.5 rounded-3 bg-card p-4 shadow-2">
      <h2 className="font-brand text-[16px] font-extrabold tracking-[-0.02em]">Status da pesquisa e próximo passo</h2>
      {children}
    </section>
  )
}
