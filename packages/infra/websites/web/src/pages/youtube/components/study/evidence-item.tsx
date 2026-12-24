import type { StudyEvidence } from '@/api/models/youtube-research-chapters'
import { formatCalendarDate } from '@/pages/search-performance/utils/format-snapshot-values'
import { ExternalLink } from '@/pages/youtube/components/external-link'
import {
  EVIDENCE_KIND_LABELS,
  EVIDENCE_LANGUAGE_LABELS,
  EVIDENCE_MARKET_LABELS,
  WARNING_LABELS,
} from '@/pages/youtube/utils/study-labels'

export function EvidenceItem({ evidence }: { evidence: StudyEvidence }) {
  return (
    <div data-evidencia={evidence.kind} className="grid gap-1 break-words">
      <p className="text-[13px] leading-snug">{evidence.isLiteral ? `"${evidence.text}"` : evidence.text}</p>
      {evidence.translation && <p className="text-[12px] leading-snug text-ink-2">Tradução: {evidence.translation}</p>}
      {evidence.method && <p className="text-[12px] leading-snug text-ink-2">O que foi contado: {evidence.method}</p>}
      <p className="flex flex-wrap items-center gap-x-1.5 gap-y-1 text-[11px] text-ink-3">
        <span className="rounded-full bg-ink px-2 py-0.5 text-[10.5px] font-bold text-card">
          {EVIDENCE_KIND_LABELS[evidence.kind]}
        </span>
        {evidence.url ? <ExternalLink href={evidence.url}>{evidence.sourceName}</ExternalLink> : <span>{evidence.sourceName}</span>}
        <span>· {evidence.publishedAt ? `publicado em ${formatCalendarDate(evidence.publishedAt)}` : 'sem data'}</span>
        <span>· lido em {formatCalendarDate(evidence.readAt)}</span>
        <span>· {EVIDENCE_MARKET_LABELS[evidence.market]}</span>
        <span>· {EVIDENCE_LANGUAGE_LABELS[evidence.language]}</span>
        {evidence.isInterested && <span className="font-semibold text-attention">· fonte interessada</span>}
        {evidence.warnings.map((warning) => (
          <span key={warning} className="font-semibold text-attention">
            · {WARNING_LABELS[warning]}
          </span>
        ))}
      </p>
    </div>
  )
}
