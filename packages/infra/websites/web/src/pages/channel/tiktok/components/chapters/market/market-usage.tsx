import { TiktokEvidenceMarket, type TiktokUsageEntry } from '@/api/models/tiktok-round-data'
import { OpenList, type OpenItem } from '@/pages/channel/tiktok/components/shared/open-list'
import { useTiktokRound } from '@/pages/channel/tiktok/contexts/tiktok-round-context'
import { describeWebAbsence } from '@/pages/channel/tiktok/utils/describe-web-absence'

const isBrazil = (entry: TiktokUsageEntry) =>
  entry.evidences.some((evidence) => evidence.market === TiktokEvidenceMarket.BRAZIL)

const toItem = ({ dimension, label, evidences }: TiktokUsageEntry): OpenItem => ({
  id: `${dimension}:${label}`,
  tag: dimension,
  title: label,
  evidences,
})

export function MarketUsage({ usage }: { usage: TiktokUsageEntry[] }) {
  const { round } = useTiktokRound()
  const absence = describeWebAbsence(round)
  return (
    <div className="grid grid-cols-2 gap-3">
      <OpenList heading="Brasil" items={usage.filter(isBrazil).map(toItem)} emptyText={absence} />
      <OpenList
        heading="Exterior e país não informado"
        items={usage.filter((entry) => !isBrazil(entry)).map(toItem)}
        emptyText={absence}
      />
    </div>
  )
}
