import { NOT_COMPARED, NOT_MEASURED } from '@/pages/instagram/utils/post-labels'
import { cn } from '@/layout/utils/styles'

type PostMetricProps = {
  label: string
  value: string
}

export function PostMetric({ label, value }: PostMetricProps) {
  const isAbsent = value.startsWith(NOT_MEASURED) || value.startsWith(NOT_COMPARED)

  return (
    <div className="grid content-start justify-items-end text-right max-md:justify-items-start max-md:text-left">
      <dd
        className={cn('tabular-nums', isAbsent ? 'text-[11.5px] text-ink-3' : 'text-[14px] font-extrabold')}
      >
        {value}
      </dd>
      <dt className="order-last text-[10.5px] text-ink-3">{label}</dt>
    </div>
  )
}
