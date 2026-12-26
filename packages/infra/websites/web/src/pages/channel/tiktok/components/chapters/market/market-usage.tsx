import { TiktokEvidenceMarket, type TiktokUsageEntry } from '@/api/models/tiktok-round-data'
import { OpenList, type OpenItem } from '@/pages/channel/tiktok/components/shared/open-list'

const EMPTY_TEXT = 'não achado nas páginas abertas'

const isBrazil = (entry: TiktokUsageEntry) =>
  entry.evidences.some((evidence) => evidence.market === TiktokEvidenceMarket.BRAZIL)

const toItem = ({ dimension, label, evidences }: TiktokUsageEntry): OpenItem => ({
  id: `${dimension}:${label}`,
  tag: dimension,
  title: label,
  evidences,
})

export function MarketUsage({ usage }: { usage: TiktokUsageEntry[] }) {
  return (
    <div className="grid grid-cols-2 gap-3">
      <OpenList heading="Brasil" items={usage.filter(isBrazil).map(toItem)} emptyText={EMPTY_TEXT} />
      <OpenList
        heading="Exterior e país não informado"
        items={usage.filter((entry) => !isBrazil(entry)).map(toItem)}
        emptyText={EMPTY_TEXT}
      />
    </div>
  )
}
