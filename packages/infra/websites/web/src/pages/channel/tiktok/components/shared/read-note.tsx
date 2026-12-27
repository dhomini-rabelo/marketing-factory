import type { ReactNode } from 'react'
import { SourceMark } from '@/pages/channel/tiktok/components/shared/source-mark'
import { formatDay } from '@/pages/channel/tiktok/utils/number-format'

type ReadNoteProps = { readDays: number[]; children: ReactNode }

function describeReadDays(readDays: number[]): string {
  const firstDay = Math.min(...readDays)
  const lastDay = Math.max(...readDays)

  return firstDay === lastDay
    ? `lido em ${formatDay(firstDay)}`
    : `lido entre ${formatDay(firstDay)} e ${formatDay(lastDay)}`
}

export function ReadNote({ readDays, children }: ReadNoteProps) {
  if (readDays.length === 0) return null

  return (
    <p className="flex flex-wrap items-center gap-2 text-[12px] text-ink-3">
      <SourceMark kind="web" />
      <span>
        {describeReadDays(readDays)} · {children}
      </span>
    </p>
  )
}
