import type { YoutubeComment } from '@/api/models/youtube-research'
import { QuestionTopicRow } from '@/pages/youtube/components/chapters/customers/question-topic-row'
import { DataTable } from '@/pages/youtube/components/study/data-table'
import { ShowMoreButton } from '@/pages/youtube/components/study/show-more-button'
import { useCappedItems } from '@/pages/youtube/hooks/use-capped-items'
import { countBy } from '@/pages/youtube/utils/count-by'

const CATCH_ALL_TOPIC = 'outros'
const COLUMNS = ['Assunto', 'Perguntas', 'Em português', 'Vídeos diferentes', 'Ler']

export function QuestionTopicsTable({ questions }: { questions: YoutubeComment[] }) {
  const topics = countBy(questions, (question) => question.topic).sort(
    (first, second) => Number(first.key === CATCH_ALL_TOPIC) - Number(second.key === CATCH_ALL_TOPIC),
  )
  const maxCount = Math.max(0, ...topics.map((topic) => topic.count))
  const { state, actions } = useCappedItems(topics)

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-2">
      <DataTable label="Perguntas por assunto" columns={COLUMNS}>
        {state.visibleItems.map((topic) => (
          <QuestionTopicRow
            key={topic.key}
            topic={topic.key}
            questions={questions.filter((question) => question.topic === topic.key)}
            maxCount={maxCount}
          />
        ))}
      </DataTable>
      <ShowMoreButton hiddenCount={state.hiddenCount} isExpanded={state.isExpanded} onClick={actions.toggle} />
    </div>
  )
}
