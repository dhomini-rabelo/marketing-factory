import { CrossReadingMarket } from '@/layout/components/research/cross-reading-market'
import { useResearchScope } from '@/layout/contexts/research-scope-context'
import type { CrossReadingRow } from '@/layout/utils/research/cross-reading'

export function CrossReadingTable({ rows }: { rows: CrossReadingRow[] }) {
  const { markets } = useResearchScope()

  return (
    <>
      {[markets.home, markets.abroad].map((market) => (
        <CrossReadingMarket key={market.key} market={market} rows={rows.filter((row) => row.market === market.key)} />
      ))}
    </>
  )
}
