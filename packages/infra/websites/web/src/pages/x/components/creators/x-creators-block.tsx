import { type ReactNode, useId } from 'react'
import { XSeal } from '@/pages/x/components/common/x-seal'
import { useXFocusTarget } from '@/pages/x/hooks/use-x-focus-target'

type XCreatorsBlockProps = {
  title: string
  subtitle?: string
  isReading?: boolean
  focusKey?: string
  children: ReactNode
}

export function XCreatorsBlock({
  title,
  subtitle,
  isReading,
  focusKey = '',
  children,
}: XCreatorsBlockProps) {
  const titleId = useId()
  const { ref } = useXFocusTarget<HTMLElement>(focusKey)

  return (
    <section ref={ref} aria-labelledby={titleId} className="grid min-w-0 gap-2">
      <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-1 border-b border-line pb-1">
        <h3 id={titleId} className="text-[18px] font-extrabold">
          {title}
        </h3>
        {isReading && <XSeal kind="reading" />}
        {subtitle && <p className="text-xs text-ink-3">{subtitle}</p>}
      </div>
      {children}
    </section>
  )
}
