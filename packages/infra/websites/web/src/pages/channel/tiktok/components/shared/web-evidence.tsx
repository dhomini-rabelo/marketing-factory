import { TiktokEvidenceWarning, TiktokStatementKind, type TiktokWebEvidence } from '@/api/models/tiktok-round-data'
import { KindChip } from '@/pages/channel/tiktok/components/shared/kind-chip'
import { SourceMark } from '@/pages/channel/tiktok/components/shared/source-mark'
import { EVIDENCE_MARKET_LABELS } from '@/pages/channel/tiktok/utils/markets'
import { describeDate, isWebUrl } from '@/pages/channel/tiktok/utils/round-values'

export function WebEvidence({ evidence }: { evidence: TiktokWebEvidence }) {
  const { kind, statement, translation, sourceName, url, publishedAt, readAt, market, warnings } = evidence
  const isUncheckedFact =
    kind === TiktokStatementKind.FACT && warnings.includes(TiktokEvidenceWarning.UNCHECKED_QUOTE)

  return (
    <div className="grid gap-1">
      <p className="text-[13px] leading-snug">{statement}</p>
      {translation && <p className="text-[12px] leading-snug text-ink-2">Tradução: {translation}</p>}
      <p className="flex flex-wrap items-center gap-x-1.5 gap-y-1 text-[11px] text-ink-3">
        <SourceMark kind="web" />
        {!isUncheckedFact && <KindChip kind={kind} />}
        {isWebUrl(url) ? (
          <a href={url} target="_blank" rel="noopener noreferrer" className="font-semibold text-brand">
            {sourceName}
          </a>
        ) : (
          <span className="font-semibold">{sourceName}</span>
        )}
        <span>· {publishedAt ? `publicado em ${describeDate(publishedAt)}` : 'sem data'}</span>
        <span>· lido em {describeDate(readAt)}</span>
        <span>· {EVIDENCE_MARKET_LABELS[market]}</span>
        {warnings.map((warning) => (
          <span key={warning} className="font-semibold text-attention">
            · {warning}
          </span>
        ))}
      </p>
    </div>
  )
}
