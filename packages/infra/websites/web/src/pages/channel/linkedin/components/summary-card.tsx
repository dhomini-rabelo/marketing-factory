import type { ReactNode } from 'react'

type SummaryCardProps = {
  label: string
  value: ReactNode
  hint: string
}

export function SummaryCard({ label, value, hint }: SummaryCardProps) {
  return (
    <div className="rounded-2 border border-line p-3.5">
      <span className="text-[11.5px] font-bold text-ink-3">{label}</span>
      <b className="mt-0.5 block font-brand text-[24px] font-extrabold leading-tight tracking-[-0.02em]">{value}</b>
      <span className="text-[12px] text-ink-3">{hint}</span>
    </div>
  )
}
