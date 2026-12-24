import type { Finding } from '@/api/models/youtube-research-chapters'
import { FindingList } from '@/pages/youtube/components/study/finding-list'
import { MARKET_LABELS } from '@/pages/youtube/utils/study-labels'

export function FindingPair({ findings }: { findings: Finding[] }) {
  const brazilFindings = findings.filter((finding) => finding.market === 'brazil')
  const otherFindings = findings.filter((finding) => finding.market !== 'brazil')
  const hasUnstated = otherFindings.some((finding) => finding.market === 'unstated')

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-3 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
      <FindingList heading={MARKET_LABELS.brazil} findings={brazilFindings} />
      <FindingList
        heading={hasUnstated ? 'Exterior e país não informado' : MARKET_LABELS.abroad}
        findings={otherFindings}
      />
    </div>
  )
}
