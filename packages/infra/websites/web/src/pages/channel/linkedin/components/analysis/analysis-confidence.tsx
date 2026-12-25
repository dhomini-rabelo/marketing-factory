import type { AnalysisConfidence } from '@/api/models/linkedin-analysis'
import { AnalysisTable } from '@/pages/channel/linkedin/components/analysis/analysis-table'

const COLUMNS = ['Afirmação', 'Amostra', 'Nível', 'Motivo']

export function AnalysisConfidenceView({ confidence }: { confidence: AnalysisConfidence }) {
  const rows = confidence.rows.map((row) => [row.claim, row.sample, row.level, row.reason])

  return (
    <div className="grid gap-2.5">
      {rows.length > 0 && <AnalysisTable columns={COLUMNS} rows={rows} />}
      {confidence.nullFields && (
        <p className="whitespace-pre-line text-[12.5px] text-ink-2">{confidence.nullFields}</p>
      )}
      {confidence.divergences.length > 0 && (
        <div className="grid gap-1 text-[12.5px]">
          <p className="font-bold">Divergências</p>
          <ul className="grid list-disc gap-0.5 pl-5">
            {confidence.divergences.map((divergence) => (
              <li key={divergence} className="whitespace-pre-line">
                {divergence}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  )
}
