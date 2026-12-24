import type { ReactNode } from 'react'
import type { XCompetitor } from '@/api/models/x'
import { XConclusions } from '@/pages/x/components/competitor/summary/x-conclusions'
import { XPeriodLines } from '@/pages/x/components/competitor/summary/x-period-lines'
import { XProfileLine } from '@/pages/x/components/competitor/summary/x-profile-line'

type XSummarySectionProps = {
  competitor: XCompetitor
  children: ReactNode
}

export function XSummarySection({ competitor, children }: XSummarySectionProps) {
  return (
    <section aria-label="Resumo" className="grid gap-3">
      <h3 className="text-base font-bold">Resumo</h3>
      <XProfileLine competitor={competitor} />
      <XPeriodLines competitor={competitor} />
      <XConclusions competitor={competitor} />
      {children}
    </section>
  )
}
