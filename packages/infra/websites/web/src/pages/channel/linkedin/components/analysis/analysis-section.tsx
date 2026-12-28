import type { UseLinkedinAnalysisDataResult } from '@/layout/hooks/api/use-linkedin-analysis-data'
import { buildRetryLabel } from '@/layout/utils/retry-label'
import { AnalysisChapter } from '@/pages/channel/linkedin/components/analysis/analysis-chapter'
import { AnalysisContent } from '@/pages/channel/linkedin/components/analysis/analysis-content'
import { AnalysisNoticesView } from '@/pages/channel/linkedin/components/analysis/analysis-notices'
import { AnalysisStateMessage } from '@/pages/channel/linkedin/components/analysis/analysis-state-message'
import { buildAnalysisNotices, formatAnalysisDate } from '@/pages/channel/linkedin/utils/analysis-notices'

type AnalysisSectionProps = {
  analysis: UseLinkedinAnalysisDataResult
  approvedCount: number
  latestCollectedAt: string | null
}

const CHAPTER_ID = 'analise'
const CHAPTER_TITLE = 'Análise'
const EMPTY_TEXT =
  'A análise ainda não foi feita. Cole o prompt do passo 2 do painel no Claude Code; ela aparece aqui quando for gravada.'

export function AnalysisSection({ analysis, approvedCount, latestCollectedAt }: AnalysisSectionProps) {
  const { data, isLoading, isFetching, isError, isNotSaved } = analysis.state

  if (isLoading) {
    return (
      <AnalysisChapter id={CHAPTER_ID} title={CHAPTER_TITLE}>
        <AnalysisStateMessage state="carregando" tone="neutral" role="status">
          Carregando a análise…
        </AnalysisStateMessage>
      </AnalysisChapter>
    )
  }

  if (isError) {
    return (
      <AnalysisChapter id={CHAPTER_ID} title={CHAPTER_TITLE}>
        <AnalysisStateMessage state="erro" tone="attention" role="alert">
          <p>Não foi possível carregar a análise.</p>
          <button
            type="button"
            className="rounded-2 bg-card px-3 py-1 text-[12.5px] font-semibold text-ink shadow-1"
            onClick={() => analysis.actions.refetch()}
          >
            {buildRetryLabel(isFetching)}
          </button>
        </AnalysisStateMessage>
      </AnalysisChapter>
    )
  }

  if (isNotSaved || !data) {
    return (
      <AnalysisChapter id={CHAPTER_ID} title={CHAPTER_TITLE}>
        <AnalysisStateMessage state="vazio" tone="neutral">
          <p>{EMPTY_TEXT}</p>
        </AnalysisStateMessage>
      </AnalysisChapter>
    )
  }

  const notices = buildAnalysisNotices({ analysis: data, approvedCount, latestCollectedAt })

  return (
    <AnalysisChapter
      id={CHAPTER_ID}
      title={CHAPTER_TITLE}
      note={`feita no Claude Code a partir da coleta de ${formatAnalysisDate(data.collectedAt)}`}
    >
      <AnalysisNoticesView notices={notices} />
      <AnalysisContent analysis={data} />
    </AnalysisChapter>
  )
}
