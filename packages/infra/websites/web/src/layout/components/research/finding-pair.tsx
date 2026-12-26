import type { ResearchFinding } from '@/api/models/research'
import { FindingList } from '@/layout/components/research/finding-list'
import { useResearchScope } from '@/layout/contexts/research-scope-context'
import { UNSTATED_MARKET_LABEL } from '@/layout/utils/research/research-labels'

export function FindingPair({ findings }: { findings: ResearchFinding[] }) {
  const { markets } = useResearchScope()
  const homeFindings = findings.filter((finding) => finding.market === markets.home.key)
  const otherFindings = findings.filter((finding) => finding.market !== markets.home.key)
  const hasUnstated = otherFindings.some((finding) => finding.market === 'unstated')

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-3 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
      <FindingList heading={markets.home.label} findings={homeFindings} />
      <FindingList
        heading={hasUnstated ? `${markets.abroad.label} e ${UNSTATED_MARKET_LABEL}` : markets.abroad.label}
        findings={otherFindings}
      />
    </div>
  )
}
