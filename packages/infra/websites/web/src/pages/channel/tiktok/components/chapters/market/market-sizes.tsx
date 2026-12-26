import {
  TiktokEvidenceMarket,
  TiktokEvidenceWarning,
  type TiktokSizeEstimate,
} from '@/api/models/tiktok-round-data'
import { OpenTable } from '@/pages/channel/tiktok/components/shared/open-table'
import { describeSizeSpread } from '@/pages/channel/tiktok/utils/size-spread'
import { useTiktokRound } from '@/pages/channel/tiktok/contexts/tiktok-round-context'
import { describeWebAbsence } from '@/pages/channel/tiktok/utils/describe-web-absence'

const COLUMNS = [
  { label: 'O que inclui' },
  { label: 'Ano base', width: 80 },
  { label: 'Valor', width: 110 },
  { label: 'Projeção', width: 150 },
  { label: 'Cresce ao ano', width: 90 },
  { label: 'Quem estima', width: 150 },
]

const describeEstimator = ({ sourceName, warnings }: TiktokSizeEstimate['evidence']) =>
  warnings.includes(TiktokEvidenceWarning.INTERESTED_SOURCE) ? `${sourceName} (vende relatório)` : sourceName

export function MarketSizes({ sizes }: { sizes: TiktokSizeEstimate[] }) {
  const { round } = useTiktokRound()
  const absence = describeWebAbsence(round)
  const spread = describeSizeSpread(sizes)
  const hasBrazilEstimate = sizes.some((size) => size.evidence.market === TiktokEvidenceMarket.BRAZIL)

  return (
    <>
      <p className="text-[13px]">
        {spread
          ? `${spread}, com recortes e anos diferentes. Serve como sinal de que cresce, não como valor.`
          : 'Sem projeções comparáveis; veja a tabela.'}
        {!hasBrazilEstimate && (
          <>
            {' '}
            <b>Brasil: número próprio {absence}.</b>
          </>
        )}
      </p>
      <OpenTable
        label="Estimativas de tamanho"
        columns={COLUMNS}
        rows={sizes.map((size, index) => ({
          id: `${index}:${size.evidence.url}`,
          label: size.scope,
          cells: [size.scope, size.year, size.value, size.projection, size.growth, describeEstimator(size.evidence)],
          evidences: [size.evidence],
        }))}
        emptyText={absence}
      />
    </>
  )
}
