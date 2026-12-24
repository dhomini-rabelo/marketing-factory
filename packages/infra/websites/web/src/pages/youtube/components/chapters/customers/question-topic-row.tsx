import type { YoutubeComment } from '@/api/models/youtube-research'
import { formatNumber } from '@/pages/search-performance/utils/format-snapshot-values'
import { ValueBar } from '@/pages/seo/components/seo-tab/value-bar'
import { CommentList } from '@/pages/youtube/components/chapters/customers/comment-list'
import { ListDialogButton } from '@/pages/youtube/components/chapters/customers/list-dialog-button'

type QuestionTopicRowProps = {
  topic: string
  questions: YoutubeComment[]
  maxCount: number
}

export function QuestionTopicRow({ topic, questions, maxCount }: QuestionTopicRowProps) {
  return (
    <tr className="border-t border-line">
      <th scope="row" className="py-1.5 pr-2 font-bold first-letter:uppercase">{topic}</th>
      <td className="w-[34%] py-1.5 pr-5">
        <ValueBar value={questions.length} max={maxCount} label={formatNumber(questions.length)} />
      </td>
      <td className="py-1.5 pr-2 tabular-nums">
        {formatNumber(questions.filter((question) => question.language === 'pt').length)}
      </td>
      <td className="py-1.5 pr-2 tabular-nums">
        {formatNumber(new Set(questions.map((question) => question.videoId)).size)}
      </td>
      <td className="py-1.5">
        <ListDialogButton label="ver perguntas" title={`Perguntas sobre ${topic}`}>
          <CommentList comments={questions} />
        </ListDialogButton>
      </td>
    </tr>
  )
}
