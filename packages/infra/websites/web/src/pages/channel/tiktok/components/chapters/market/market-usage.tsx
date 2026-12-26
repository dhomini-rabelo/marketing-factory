import { TiktokEvidenceMarket, type TiktokUsageEntry, type TiktokWebEvidence } from '@/api/models/tiktok-round-data'
import { OpenList, type OpenItem } from '@/pages/channel/tiktok/components/shared/open-list'
import { useTiktokRound } from '@/pages/channel/tiktok/contexts/tiktok-round-context'
import { describeWebAbsence } from '@/pages/channel/tiktok/utils/describe-web-absence'

const isBrazil = (evidence: TiktokWebEvidence) => evidence.market === TiktokEvidenceMarket.BRAZIL

const isElsewhere = (evidence: TiktokWebEvidence) => !isBrazil(evidence)

function toItems(usage: TiktokUsageEntry[], belongs: (evidence: TiktokWebEvidence) => boolean): OpenItem[] {
  return usage
    .map(({ dimension, label, evidences }, position) => ({
      id: `${dimension}:${label}:${position}`,
      tag: dimension,
      title: label,
      evidences: evidences.filter(belongs),
    }))
    .filter((item) => item.evidences.length > 0)
}

export function MarketUsage({ usage }: { usage: TiktokUsageEntry[] }) {
  const { round } = useTiktokRound()
  const absence = describeWebAbsence(round)

  return (
    <div className="grid grid-cols-2 gap-3">
      <OpenList heading="Brasil" items={toItems(usage, isBrazil)} emptyText={absence} />
      <OpenList heading="Exterior e país não informado" items={toItems(usage, isElsewhere)} emptyText={absence} />
    </div>
  )
}
