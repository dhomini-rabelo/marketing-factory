import type { LinkedinAnalysisHttp } from '@/api/models/linkedin-analysis'
import { AnalysisAssumptions } from '@/pages/channel/linkedin/components/analysis/analysis-assumptions'
import { AnalysisBase } from '@/pages/channel/linkedin/components/analysis/analysis-base'
import { AnalysisBlocks } from '@/pages/channel/linkedin/components/analysis/analysis-blocks'
import { AnalysisCompetitorReportView } from '@/pages/channel/linkedin/components/analysis/analysis-competitor-report'
import { AnalysisConclusions } from '@/pages/channel/linkedin/components/analysis/analysis-conclusions'
import { AnalysisConfidenceView } from '@/pages/channel/linkedin/components/analysis/analysis-confidence'
import { AnalysisMissing } from '@/pages/channel/linkedin/components/analysis/analysis-missing'
import { AnalysisOpening } from '@/pages/channel/linkedin/components/analysis/analysis-opening'
import { AnalysisPart } from '@/pages/channel/linkedin/components/analysis/analysis-part'
import { AnalysisRecommendationView } from '@/pages/channel/linkedin/components/analysis/analysis-recommendation'
import { ANALYSIS_PARTS } from '@/pages/channel/linkedin/utils/analysis-labels'
import {
  buildAnalysisParts,
  hasBase,
  hasConfidence,
  hasRecommendation,
} from '@/pages/channel/linkedin/utils/analysis-parts'

const NOT_POSSIBLE_TEXT = 'Ainda não é possível comparar concorrentes: a análise cobre uma amostra sem base comparável.'

export function AnalysisContent({ analysis }: { analysis: LinkedinAnalysisHttp }) {
  const { summary, base, crossCompetitor, recommendation, confidence, missing, assumptions } = ANALYSIS_PARTS

  return (
    <>
      <AnalysisPart id={summary.id} title={summary.label}>
        <AnalysisOpening analysis={analysis} parts={buildAnalysisParts(analysis)} />
        <AnalysisConclusions conclusions={analysis.conclusions} />
      </AnalysisPart>
      {hasBase(analysis) && (
        <AnalysisPart id={base.id} title={base.label}>
          <AnalysisBase base={analysis.base} />
        </AnalysisPart>
      )}
      {analysis.competitorReports.map((report) => (
        <AnalysisCompetitorReportView key={report.competitor} report={report} />
      ))}
      <AnalysisPart id={crossCompetitor.id} title={crossCompetitor.label}>
        {analysis.crossCompetitor.blocks.length > 0 ? (
          <AnalysisBlocks blocks={analysis.crossCompetitor.blocks} />
        ) : (
          <p className="text-[12.5px] italic text-ink-2">
            {analysis.crossCompetitor.status === 'done' ? 'Sem comparação registrada.' : NOT_POSSIBLE_TEXT}
          </p>
        )}
      </AnalysisPart>
      {hasRecommendation(analysis) && (
        <AnalysisPart id={recommendation.id} title={recommendation.label}>
          <AnalysisRecommendationView recommendation={analysis.recommendation} />
        </AnalysisPart>
      )}
      {hasConfidence(analysis) && (
        <AnalysisPart id={confidence.id} title={confidence.label}>
          <AnalysisConfidenceView confidence={analysis.confidence} />
        </AnalysisPart>
      )}
      {analysis.missing.length > 0 && (
        <AnalysisPart id={missing.id} title={missing.label}>
          <AnalysisMissing items={analysis.missing} />
        </AnalysisPart>
      )}
      {analysis.assumptions.length > 0 && (
        <AnalysisPart id={assumptions.id} title={assumptions.label}>
          <AnalysisAssumptions assumptions={analysis.assumptions} />
        </AnalysisPart>
      )}
    </>
  )
}
