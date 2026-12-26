import type { ReactNode } from 'react'
import type { TiktokEvidence } from '@/api/models/tiktok-round-data'
import { SourceMark } from '@/pages/channel/tiktok/components/shared/source-mark'
import { isExample } from '@/pages/channel/tiktok/utils/round-values'

type ExampleLineProps = {
  evidences: TiktokEvidence[]
  children: ReactNode
}

export function ExampleLine({ evidences, children }: ExampleLineProps) {
  if (!evidences.some(isExample)) return null

  return (
    <p className="flex items-center gap-2 text-[12px] font-semibold text-attention">
      <SourceMark kind="example" /> {children}
    </p>
  )
}
