import type { AnalysisEvidence as AnalysisEvidenceData } from '@/api/models/linkedin-analysis'

export function AnalysisEvidence({ evidence }: { evidence: AnalysisEvidenceData }) {
  const { statement, ref, url, competitor } = evidence

  return (
    <div data-evidencia className="grid gap-1">
      <p className="whitespace-pre-line text-[13px] leading-snug">{statement}</p>
      <p className="flex flex-wrap items-center gap-x-1.5 gap-y-1 text-[11px] text-ink-3">
        {competitor && <span className="font-semibold">{competitor}</span>}
        {ref && <span className="rounded-full border border-line px-1.5 py-0.5 font-bold text-ink-2">{ref}</span>}
        {url && (
          <a href={url} target="_blank" rel="noopener noreferrer" className="font-semibold text-brand">
            Ver post
          </a>
        )}
      </p>
    </div>
  )
}
