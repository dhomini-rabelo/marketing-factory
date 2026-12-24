import type { YoutubeComment } from '@/api/models/youtube-research'
import { formatNumber } from '@/pages/search-performance/utils/format-snapshot-values'
import { ValueBar } from '@/pages/seo/components/seo-tab/value-bar'
import { CommentList } from '@/pages/youtube/components/overview/audience-questions/comment-list'
import { ListDialogButton } from '@/pages/youtube/components/overview/detail-lists/list-dialog-button'
import { countBy } from '@/pages/youtube/utils/count-by'

type QuestionTopicsTableProps = {
  questions: YoutubeComment[]
}

export function QuestionTopicsTable({ questions }: QuestionTopicsTableProps) {
  const topics = countBy(questions, (question) => question.topic)
  const maxCount = topics[0]?.count ?? 0

  return (
    <table aria-label="Perguntas por assunto" className="w-full border-collapse text-left text-[13px]">
      <thead>
        <tr className="bg-bg text-[11.5px] text-ink-3">
          <th className="px-4 py-1.5 font-semibold">Assunto</th>
          <th className="w-[34%] px-2 py-1.5 font-semibold">Perguntas</th>
          <th className="px-2 py-1.5 text-right font-semibold">Em português</th>
          <th className="px-2 py-1.5 text-right font-semibold">Vídeos diferentes</th>
          <th className="px-4 py-1.5 font-semibold">Ler</th>
        </tr>
      </thead>
      <tbody>
        {topics.map((topic) => {
          const ofTopic = questions.filter((question) => question.topic === topic.key)
          return (
            <tr key={topic.key} className="border-t border-line">
              <th scope="row" className="px-4 py-1.5 font-bold">{topic.key}</th>
              <td className="px-2 py-1.5">
                <ValueBar value={topic.count} max={maxCount} label={formatNumber(topic.count)} />
              </td>
              <td className="px-2 py-1.5 text-right tabular-nums">
                {formatNumber(ofTopic.filter((question) => question.language === 'pt').length)}
              </td>
              <td className="px-2 py-1.5 text-right tabular-nums">
                {formatNumber(new Set(ofTopic.map((question) => question.videoId)).size)}
              </td>
              <td className="px-4 py-1.5">
                <ListDialogButton label="ver perguntas" title={`Perguntas sobre ${topic.key}`}>
                  <CommentList comments={ofTopic} />
                </ListDialogButton>
              </td>
            </tr>
          )
        })}
      </tbody>
    </table>
  )
}
