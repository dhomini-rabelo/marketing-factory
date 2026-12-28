import { ChapterNav } from '@/layout/components/research/chapter-nav'
import type { UseLinkedinAnalysisDataResult } from '@/layout/hooks/api/use-linkedin-analysis-data'
import { formatAnalysisDate } from '@/pages/linkedin/utils/analysis-notices'
import { buildAnalysisParts } from '@/pages/linkedin/utils/analysis-parts'

export function AnalysisTopNav({ analysis }: { analysis: UseLinkedinAnalysisDataResult }) {
  const { data, isLoading, isError, isNotSaved } = analysis.state
  if (isLoading || isError || isNotSaved || !data) return null

  const chapters = buildAnalysisParts(data).map((part) => ({ anchor: part.id, label: part.label }))

  return (
    <ChapterNav chapters={chapters} gutter="wide">
      <span>
        Coletada em <b>{formatAnalysisDate(data.collectedAt)}</b>
      </span>
    </ChapterNav>
  )
}
