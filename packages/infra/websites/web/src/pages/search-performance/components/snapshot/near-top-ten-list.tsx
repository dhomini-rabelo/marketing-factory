import type { SearchPageRow, SearchQueryRow } from '@/api/models/search-snapshot'
import { PositionChip } from '@/pages/search-performance/components/snapshot/position-chip'
import { formatNumber, formatPercent } from '@/pages/search-performance/utils/format-snapshot-values'
import { SEARCH_ROWS_LIMIT, type NearTopTenKind } from '@/pages/search-performance/utils/near-top-ten'
import { getPositionBand } from '@/pages/search-performance/utils/position-band'
import { stripSiteOrigin } from '@/pages/search-performance/utils/position-tone'
import { ValueBar } from '@/pages/seo/components/seo-tab/value-bar'

type NearTopTenListProps = {
  kind: NearTopTenKind
  rows: SearchQueryRow[] | SearchPageRow[]
  totalRows: number
  showBand?: boolean
}

type NearTopTenLabels = {
  title: string
  column: string
  emptyText: string
  limitNote: string
  note: string | null
}

const NEAR_TOP_TEN_LABELS: Record<NearTopTenKind, NearTopTenLabels> = {
  queries: {
    title: 'Consultas quase no top 10 (posição 8 a 20)',
    column: 'Consulta',
    emptyText: 'Nenhuma consulta entre as posições 8 e 20 neste retrato',
    limitNote: `O Search Console cortou esta lista em ${formatNumber(SEARCH_ROWS_LIMIT)} linhas; pode haver consultas fora dela.`,
    note: 'A soma das consultas fica abaixo do total porque o Google esconde as consultas raras.',
  },
  pages: {
    title: 'Páginas quase no top 10 (posição 8 a 20)',
    column: 'Página',
    emptyText: 'Nenhuma página entre as posições 8 e 20 neste retrato',
    limitNote: `O Search Console cortou esta lista em ${formatNumber(SEARCH_ROWS_LIMIT)} linhas; pode haver páginas fora dela.`,
    note: null,
  },
}

const HEAD_CLASS =
  'sticky top-0 z-10 bg-card px-3 py-2 text-left text-[12px] font-bold text-ink-3 shadow-[inset_0_-1px_0_var(--color-line)]'
const NUMBER_HEAD_CLASS = `${HEAD_CLASS} text-right`
const CELL_CLASS = 'px-3 py-2 align-middle'
const NUMBER_CELL_CLASS = `${CELL_CLASS} text-right tabular-nums`

function readRowKey(row: SearchQueryRow | SearchPageRow): string {
  return 'query' in row ? row.query : row.page
}

export function NearTopTenList({ kind, rows, totalRows, showBand = false }: NearTopTenListProps) {
  const labels = NEAR_TOP_TEN_LABELS[kind]
  const maxImpressions = Math.max(0, ...rows.map((row) => row.impressions))
  const formatKey = kind === 'pages' ? stripSiteOrigin : (key: string) => key

  return (
    <div className="overflow-hidden rounded-3 bg-card shadow-1">
      <div className="flex items-baseline justify-between px-4 pb-2 pt-3">
        <h3 className="text-[15px] font-bold">{labels.title}</h3>
      </div>
      {rows.length === 0 ? (
        <p className="px-4 pb-3 text-[13px] text-ink-2">{labels.emptyText}</p>
      ) : (
        <div className="max-h-[392px] overflow-y-auto">
          <table aria-label={labels.title} className="w-full table-fixed border-collapse text-[13.5px]">
            <thead>
              <tr>
                <th className={HEAD_CLASS}>{labels.column}</th>
                <th className={`${NUMBER_HEAD_CLASS} w-[80px]`}>Cliques</th>
                <th className={`${NUMBER_HEAD_CLASS} w-[200px]`}>Impressões</th>
                <th className={`${NUMBER_HEAD_CLASS} w-[72px]`}>CTR</th>
                <th className={`${NUMBER_HEAD_CLASS} w-[92px]`}>Posição</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => {
                const key = readRowKey(row)
                return (
                  <tr key={key} className="even:bg-bg/55 hover:bg-brand-soft/40">
                    <td className={`${CELL_CLASS} truncate font-medium`} title={key}>
                      {formatKey(key)}
                      {showBand && (
                        <span className="ml-2 rounded-full bg-brand-soft px-2 py-[2px] text-[11px] font-bold text-brand-deep">
                          {getPositionBand(row.position)}
                        </span>
                      )}
                    </td>
                    <td className={NUMBER_CELL_CLASS}>{formatNumber(row.clicks)}</td>
                    <td className={CELL_CLASS}>
                      <ValueBar value={row.impressions} max={maxImpressions} label={formatNumber(row.impressions)} />
                    </td>
                    <td className={`${NUMBER_CELL_CLASS} text-ink-2`}>{formatPercent(row.ctr)}</td>
                    <td className={`${CELL_CLASS} text-right`}>
                      <PositionChip position={row.position} />
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}
      {labels.note && <p className="px-4 pb-3 pt-2 text-xs text-ink-3">{labels.note}</p>}
      {totalRows === SEARCH_ROWS_LIMIT && <p className="px-4 pb-3 text-xs text-attention">{labels.limitNote}</p>}
    </div>
  )
}
