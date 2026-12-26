import { NOT_SHOWN, formatMetric } from '@/pages/channel/linkedin/utils/calculos'

type MetricValueProps = {
  value: number | null
}

export function MetricValue({ value }: MetricValueProps) {
  if (value === null) return <span className="text-[12px] font-normal italic text-ink-3">{NOT_SHOWN}</span>
  return <span>{formatMetric(value)}</span>
}
