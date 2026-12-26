import { FORMAT_COLORS, FORMAT_LABELS } from '@/pages/channel/linkedin/utils/calculos'
import type { PostFormat } from '@/api/models/linkedin-competitor'

type FormatChipProps = {
  format: PostFormat
}

export function FormatChip({ format }: FormatChipProps) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-line px-2 py-px text-[11px] font-semibold text-ink-2">
      <i className="block size-2 rounded-full" style={{ backgroundColor: FORMAT_COLORS[format] }} />
      {FORMAT_LABELS[format]}
    </span>
  )
}
