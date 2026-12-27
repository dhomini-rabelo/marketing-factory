import { useParams } from 'react-router'
import { useInstagramAnswersData } from '@/layout/hooks/api/use-instagram-answers-data'
import { useInstagramSummaryData } from '@/layout/hooks/api/use-instagram-summary-data'
import { Section } from '@/pages/instagram/components/section'
import { SectionPart } from '@/pages/instagram/components/section-part'
import { CentralCard } from '@/pages/instagram/components/summary/central-card'
import { SummaryError } from '@/pages/instagram/components/summary/summary-error'
import { useInstagramCollectionId } from '@/pages/instagram/hooks/use-instagram-collection-id'
import { CENTRAL_QUESTIONS } from '@/pages/instagram/utils/central-questions'
import { SUMMARY_SECTION } from '@/pages/instagram/utils/research-sections'

export function SummarySection() {
  const { projectId = '' } = useParams()
  const { state } = useInstagramCollectionId()
  const input = { projectId, collectionId: state.collectionId, enabled: state.collectionId !== '' }
  const answers = useInstagramAnswersData(input)
  const summary = useInstagramSummaryData(input)
  const isLoading = answers.state.isLoading || summary.state.isLoading
  const hasFailed =
    (answers.state.isError && !answers.state.data) || (summary.state.isError && !summary.state.data)
  const recorded = summary.state.data?.summary

  function handleRetry() {
    answers.actions.refetch()
    summary.actions.refetch()
  }

  return (
    <Section id={SUMMARY_SECTION.id} title={SUMMARY_SECTION.label}>
      {isLoading && <p role="status" className="text-[13px] text-ink-3">Carregando o resumo...</p>}
      {hasFailed && <SummaryError message="Não foi possível carregar o resumo." onRetry={handleRetry} />}
      {!isLoading && !hasFailed && (
        <>
          {recorded && (
            <div className="grid gap-3 rounded-3 bg-card p-4 shadow-1">
              <p className="text-[15px] font-bold">{recorded.title}</p>
              <p className="border-l-4 border-brand pl-3 text-[16px] font-semibold leading-snug">{recorded.paragraph}</p>
            </div>
          )}
          <SectionPart title={`As ${CENTRAL_QUESTIONS.length} respostas centrais`} note="cada uma leva ao seu capítulo">
            <ol className="grid grid-cols-[minmax(0,1fr)] gap-2">
              {CENTRAL_QUESTIONS.map((central, index) => (
                <CentralCard
                  key={central.id}
                  position={index + 1}
                  central={central}
                  answer={answers.state.data?.answers.find(({ questionId }) => questionId === central.id)}
                />
              ))}
            </ol>
          </SectionPart>
        </>
      )}
    </Section>
  )
}
