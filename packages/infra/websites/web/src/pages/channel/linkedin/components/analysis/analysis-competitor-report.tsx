import type { AnalysisCompetitorReport } from '@/api/models/linkedin-analysis'
import { AnalysisBlocks } from '@/pages/channel/linkedin/components/analysis/analysis-blocks'
import { AnalysisPart } from '@/pages/channel/linkedin/components/analysis/analysis-part'
import { buildCompetitorPartId } from '@/pages/channel/linkedin/utils/analysis-parts'

export function AnalysisCompetitorReportView({ report }: { report: AnalysisCompetitorReport }) {
  return (
    <AnalysisPart id={buildCompetitorPartId(report.competitor)} title={report.competitor} note="concorrente">
      {report.sections.map((section) => (
        <section key={section.id} data-bloco={section.id} aria-label={section.title} className="grid gap-2">
          <h4 className="text-[13px] font-bold">{section.title}</h4>
          <AnalysisBlocks blocks={section.blocks} />
        </section>
      ))}
    </AnalysisPart>
  )
}
