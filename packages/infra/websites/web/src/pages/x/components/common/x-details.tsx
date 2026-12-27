import type { ReactNode } from 'react'
import { useXFocusTarget } from '@/pages/x/hooks/use-x-focus-target'

type XDetailsProps = {
  focusKey?: string
  summary: ReactNode
  children: ReactNode
}

export function XDetails({ focusKey = '', summary, children }: XDetailsProps) {
  const { ref } = useXFocusTarget<HTMLDetailsElement>(focusKey)

  return (
    <details ref={ref} className="border-t border-line px-3.5 py-2.5 first:border-t-0">
      <summary className="cursor-pointer rounded-1 focus-visible:outline-2 focus-visible:outline-brand">
        {summary}
      </summary>
      <div className="mt-2.5 grid gap-2.5">{children}</div>
    </details>
  )
}
