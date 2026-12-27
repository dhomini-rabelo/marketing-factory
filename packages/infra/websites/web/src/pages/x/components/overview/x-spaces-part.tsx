import { XSeal } from '@/pages/x/components/common/x-seal'
import type { ReactNode } from 'react'

type XSpacesPartProps = {
  title: string
  isReading?: boolean
  children: ReactNode
}

export function XSpacesPart({ title, isReading = false, children }: XSpacesPartProps) {
  return (
    <div role="group" aria-label={title} className="grid min-w-0 gap-1.5">
      <div className="flex flex-wrap items-baseline gap-x-2.5 border-b border-line pb-1">
        <h3 className="text-[18px] font-extrabold">{title}</h3>
        {isReading && <XSeal kind="reading" />}
      </div>
      {children}
    </div>
  )
}
