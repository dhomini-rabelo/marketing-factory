import type { TiktokAnnotationEvidence } from '@/api/models/tiktok-round-data'
import { KindChip } from '@/pages/channel/tiktok/components/shared/kind-chip'
import { SourceMark } from '@/pages/channel/tiktok/components/shared/source-mark'
import { formatShortDay } from '@/pages/channel/tiktok/utils/evidence-labels'
import { isWebUrl } from '@/pages/channel/tiktok/utils/round-values'

type EvidenceLineProps = {
  evidence: TiktokAnnotationEvidence
  linkLabel?: string
}

export function EvidenceLine({ evidence, linkLabel = 'abrir' }: EvidenceLineProps) {
  return (
    <p className="flex flex-wrap items-center gap-x-1.5 gap-y-1 text-[11.5px] text-ink-3">
      {evidence.example && <SourceMark kind="example" />}
      <KindChip kind={evidence.kind} />
      <span>
        {evidence.tool} · visto em {formatShortDay(evidence.collectedAt)}
      </span>
      {evidence.url && isWebUrl(evidence.url) && (
        <a href={evidence.url} target="_blank" rel="noopener noreferrer" className="font-semibold text-brand">
          {linkLabel}
        </a>
      )}
    </p>
  )
}
