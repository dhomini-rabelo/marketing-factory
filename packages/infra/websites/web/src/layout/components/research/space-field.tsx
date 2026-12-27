import type { ReactNode } from 'react'

type SpaceFieldProps = {
  label: string
  children: ReactNode
}

export function SpaceField({ label, children }: SpaceFieldProps) {
  return (
    <div>
      <dt className="text-[11px] font-bold uppercase text-ink-3">{label}</dt>
      <dd>{children}</dd>
    </div>
  )
}
