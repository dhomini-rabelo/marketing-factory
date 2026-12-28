import type { ChannelAnalysis } from '@/api/models/channel-analysis'
import type { Competitor } from '@/api/models/competitor'
import { formatFindingsSummary } from '@/pages/channel/ads/utils/format-findings-summary'
import { BestContent } from '@/pages/channel/components/best-content'
import { ChannelScore } from '@/pages/channel/components/channel-score'
import { FindingsByAspect } from '@/pages/channel/components/findings-by-aspect'
import { PartialNotice } from '@/pages/channel/components/partial-notice'
import { groupFindingsByAspect } from '@/pages/channel/utils/group-findings-by-aspect'

type AdsAnalysisResultProps = {
  analysis: ChannelAnalysis
  competitors: Competitor[]
}

export function AdsAnalysisResult({ analysis, competitors }: AdsAnalysisResultProps) {
  const findingsByAspect = groupFindingsByAspect(analysis.findings, competitors)

  return (
    <div className="grid content-start gap-5">
      <p className="flex flex-wrap gap-x-4 gap-y-1 text-[13px] text-ink-2">
        {formatFindingsSummary(analysis.collectedAt, findingsByAspect).map((text) => (
          <span key={text}>{text}</span>
        ))}
      </p>
      {analysis.partial && <PartialNotice />}
      <div className="grid grid-cols-2 gap-4">
        <ChannelScore score={analysis.score} rationale={analysis.rationale} />
        <BestContent bestContent={analysis.bestContent} />
      </div>
      <FindingsByAspect findingsByAspect={findingsByAspect} />
    </div>
  )
}
