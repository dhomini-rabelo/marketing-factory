import type { ReactNode } from 'react'

type XSpacesPartProps = {
  title: string
  children: ReactNode
}

export function XSpacesPart({ title, children }: XSpacesPartProps) {
  return (
    <div role="group" aria-label={title} className="grid min-w-0 gap-1.5">
      <h3 className="font-bold">{title}</h3>
      {children}
    </div>
  )
}
