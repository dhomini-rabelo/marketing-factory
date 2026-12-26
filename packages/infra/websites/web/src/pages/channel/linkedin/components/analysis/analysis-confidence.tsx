import type { AnalysisConfidence } from '@/api/models/linkedin-analysis'
import { AnalysisTable } from '@/pages/channel/linkedin/components/analysis/analysis-table'

const COLUMNS = ['Afirmação', 'Amostra', 'Nível', 'Motivo']

export function AnalysisConfidenceView({ confidence }: { confidence: AnalysisConfidence }) {
  const rows = confidence.rows.map((row) => [row.claim, row.sample, row.level, row.reason])

  return (
    <div className="grid gap-2.5">
      {rows.length > 0 && <AnalysisTable columns={COLUMNS} rows={rows} />}
      {confidence.nullFields && (
        <p data-confianca="campos-nulos" className="whitespace-pre-line rounded-3 bg-card p-3.5 text-[12.5px] text-ink-2 shadow-1">
          {confidence.nullFields}
        </p>
      )}
      {confidence.divergences.length > 0 && (
        <div data-confianca="divergencias" className="grid gap-1 rounded-3 bg-card p-3.5 text-[12.5px] shadow-1">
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
