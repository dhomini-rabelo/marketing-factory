import type { YoutubeResearch, YoutubeStatement, YoutubeStatementKind } from '@/api/models/youtube-research'
import { formatNumber } from '@/pages/search-performance/utils/format-snapshot-values'
import { StatementList } from '@/pages/youtube/components/overview/brand-mentions/statement-list'
import { ListDialogButton } from '@/pages/youtube/components/overview/detail-lists/list-dialog-button'
import { STATEMENT_KIND_LABELS } from '@/pages/youtube/utils/youtube-labels'

const KINDS: YoutubeStatementKind[] = ['praise', 'criticism', 'price', 'privacy', 'pain', 'feature_request']

type BrandStatementsTableProps = {
  research: YoutubeResearch
}

function groupByBrand({ competitors, statements }: YoutubeResearch): { brand: string; statements: YoutubeStatement[] }[] {
  const names = competitors.map((competitor) => competitor.name)
  return [
    ...names.map((name) => ({ brand: name, statements: statements.filter((statement) => statement.brand === name) })),
    {
      brand: 'Outras ferramentas',
      statements: statements.filter((statement) => statement.brand !== null && !names.includes(statement.brand)),
    },
    { brand: 'Sem marca citada', statements: statements.filter((statement) => statement.brand === null) },
  ].filter((group) => group.statements.length > 0)
}

export function BrandStatementsTable({ research }: BrandStatementsTableProps) {
  return (
    <table aria-label="Falas por marca" className="w-full border-collapse text-left text-[13px]">
      <thead>
        <tr className="bg-bg text-[11.5px] text-ink-3">
          <th className="px-4 py-1.5 font-semibold">Marca</th>
          {KINDS.map((kind) => (
            <th key={kind} className="px-2 py-1.5 text-right font-semibold">{STATEMENT_KIND_LABELS[kind]}</th>
          ))}
          <th className="px-2 py-1.5 text-right font-semibold">Total</th>
          <th className="px-4 py-1.5 font-semibold">Falas</th>
        </tr>
      </thead>
      <tbody>
        {groupByBrand(research).map((group) => (
          <tr key={group.brand} className="border-t border-line">
            <th scope="row" className="px-4 py-1.5 font-bold">{group.brand}</th>
            {KINDS.map((kind) => (
              <td key={kind} className="px-2 py-1.5 text-right tabular-nums">
                {formatNumber(group.statements.filter((statement) => statement.kind === kind).length)}
              </td>
            ))}
            <td className="px-2 py-1.5 text-right font-bold tabular-nums">{formatNumber(group.statements.length)}</td>
            <td className="px-4 py-1.5">
              <ListDialogButton label="ler" title={`Falas: ${group.brand}`}>
                <StatementList
                  statements={group.statements}
                  videos={research.videos}
                  competitorNames={research.competitors.map((competitor) => competitor.name)}
                />
              </ListDialogButton>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}
