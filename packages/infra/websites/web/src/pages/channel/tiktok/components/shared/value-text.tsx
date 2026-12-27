import type { TiktokValue } from '@/api/models/tiktok-round-data'
import { describeMissing, isMissing } from '@/pages/channel/tiktok/utils/round-values'

type ValueTextProps = {
  value: TiktokValue
  fallback?: string
}

export function ValueText({ value, fallback }: ValueTextProps) {
  if (!isMissing(value)) return <span>{value}</span>

  const reason = describeMissing(value)

  return (
    <span className="text-[12px] italic text-attention" title={fallback ? reason : undefined}>
      {fallback ?? reason}
    </span>
  )
}
