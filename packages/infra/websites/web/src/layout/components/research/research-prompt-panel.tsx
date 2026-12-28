import type { ReactNode } from 'react'

export function ResearchPromptPanel({ children }: { children: ReactNode }) {
  return (
    <section aria-label="Status da pesquisa e próximo passo" className="grid gap-2.5 rounded-3 bg-card p-2.5 shadow-2">
      <h2 className="sr-only">Status da pesquisa e próximo passo</h2>
      {children}
    </section>
  )
}
