import type { InstagramCommentReading } from '@/api/models/instagram'
import { COMMENT_KIND_LABELS, describeCommentReading } from '@/pages/instagram/utils/comment-labels'

type PostCommentsProps = {
  reading: InstagramCommentReading | null
}

export function PostComments({ reading }: PostCommentsProps) {
  const comments = reading?.comments ?? []

  return (
    <section
      aria-label="Comentários do post"
      className="mb-3 grid gap-1.5 rounded-3 border border-line p-3 text-[12.5px]"
    >
      <h4 className="text-[12px] font-extrabold">Comentários do post</h4>
      <p className="text-ink-2">{describeCommentReading(reading)}</p>
      {comments.length > 0 && (
        <details>
          <summary className="cursor-pointer text-[11.5px] font-semibold text-brand">
            ver os comentários lidos
          </summary>
          <ul className="grid gap-1 pt-1.5">
            {comments.map((comment) => (
              <li key={comment.number} className="break-words">
                <span className="mr-1.5 text-[11px] font-bold uppercase text-ink-3">
                  {COMMENT_KIND_LABELS[comment.kind]}
                </span>
                <span>{comment.text}</span>
              </li>
            ))}
          </ul>
        </details>
      )}
    </section>
  )
}
