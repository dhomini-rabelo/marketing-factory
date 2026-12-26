import type { ReactNode } from 'react'

type XCompanyGroupProps = {
  name: string
  children: ReactNode
}

export function XCompanyGroup({ name, children }: XCompanyGroupProps) {
  return (
    <div role="group" aria-label={name} className="grid grid-cols-[minmax(0,1fr)] gap-4">
      <h3 className="text-base font-bold">{name}</h3>
      {children}
    </div>
  )
}
