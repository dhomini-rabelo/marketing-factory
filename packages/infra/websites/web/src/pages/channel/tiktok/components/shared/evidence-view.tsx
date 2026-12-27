import type { TiktokEvidence } from '@/api/models/tiktok-round-data'
import { EvidenceLine } from '@/pages/channel/tiktok/components/shared/evidence-line'
import { SourceMark } from '@/pages/channel/tiktok/components/shared/source-mark'
import { WebEvidence } from '@/pages/channel/tiktok/components/shared/web-evidence'

type EvidenceViewProps = {
  evidence: TiktokEvidence
  linkLabel?: string
}

export function EvidenceView({ evidence, linkLabel }: EvidenceViewProps) {
  if (evidence.origin === 'web') return <WebEvidence evidence={evidence} />
  if (evidence.origin === 'annotation') return <EvidenceLine evidence={evidence} linkLabel={linkLabel} />

  return (
    <p className="flex flex-wrap items-center gap-x-1.5 gap-y-1 text-[11.5px] text-ink-3">
      <SourceMark kind="example" />
      <span>{evidence.statement}</span>
    </p>
  )
}
