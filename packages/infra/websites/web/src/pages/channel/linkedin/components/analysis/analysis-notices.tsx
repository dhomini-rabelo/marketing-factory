import { AnalysisStateMessage } from '@/pages/channel/linkedin/components/analysis/analysis-state-message'
import { formatAnalysisDate, type AnalysisNotices } from '@/pages/channel/linkedin/utils/analysis-notices'

const DAY_MONTH_LENGTH = 5

function formatDayMonth(value: string): string {
  return formatAnalysisDate(value).slice(0, DAY_MONTH_LENGTH)
}

export function AnalysisNoticesView({ notices }: { notices: AnalysisNotices }) {
  const { partial, outdated } = notices

  return (
    <>
      {partial && (
        <AnalysisStateMessage state="parcial" tone="attention">
          <p>
            Análise parcial: cobre {partial.coveredCount} de {partial.totalCount} concorrentes aprovados
            {partial.missingNames.length > 0 && `; faltam ${partial.missingNames.join(', ')}`}.
          </p>
        </AnalysisStateMessage>
      )}
      {outdated && (
        <AnalysisStateMessage state="desatualizada" tone="attention">
          <p>
            Há coleta mais nova ({formatDayMonth(outdated.latestCollectedAt)}) que a análise (
            {formatDayMonth(outdated.analysisCollectedAt)}); refaça o passo 2.
          </p>
        </AnalysisStateMessage>
      )}
    </>
  )
}
