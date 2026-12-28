import type { ResearchComment } from '@/api/models/research-material'
import { describeComment } from '@/layout/utils/research/research-material'

export function ResearchMaterialComments({ comments }: { comments: ResearchComment[] }) {
  return (
    <ul className="grid grid-cols-[minmax(0,1fr)] gap-2 rounded-2 bg-code-bg p-3">
      {comments.map((comment) => (
        <li key={comment.position}>
          <p className="text-xs text-ink-3">{describeComment(comment)}</p>
          <p className="whitespace-pre-line">{comment.text}</p>
        </li>
      ))}
    </ul>
  )
}
