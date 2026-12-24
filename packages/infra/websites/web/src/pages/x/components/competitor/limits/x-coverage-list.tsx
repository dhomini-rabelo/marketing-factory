import { type XCompetitor, XStage } from '@/api/models/x'
import { XReason } from '@/pages/x/components/common/x-reason'
import { formatXDate } from '@/pages/x/utils/format-x-date'
import { X_COVERAGE_SITUATION_LABELS, X_SEARCH_METHOD_LABELS } from '@/pages/x/utils/x-limits'

type XCoverageListProps = {
  competitor: XCompetitor
}

export function XCoverageList({ competitor }: XCoverageListProps) {
  const { coverage, stages, limits } = competitor

  return (
    <div className="grid gap-2">
      <h4 className="font-bold">Cobertura da busca</h4>
      {coverage.length === 0 && (
        <XReason field="coverage" stage={stages[XStage.BEST]} limits={limits} />
      )}
      {coverage.length > 0 && (
        <ul aria-label="Cobertura da busca" className="grid gap-2 md:grid-cols-2">
          {coverage.map((item) => (
            <li key={item.quarter} className="rounded-2 bg-card px-3 py-2 text-sm shadow-1">
              <p className="font-bold">
                {formatXDate(item.start)} a {formatXDate(item.end)}
              </p>
              <p>Termo: {item.query ?? 'não gravado'}</p>
              <p>Método: {item.method ? X_SEARCH_METHOD_LABELS[item.method] : 'não gravado'}</p>
              <p>
                Lidos: {item.resultsRead}. Válidos: {item.valid}
              </p>
              <p>{X_COVERAGE_SITUATION_LABELS[item.status]}</p>
              {item.reachedLimit && <p className="text-ink-2">parou no limite</p>}
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
