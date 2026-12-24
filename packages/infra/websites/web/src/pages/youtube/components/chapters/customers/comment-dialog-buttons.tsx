import type { YoutubeComment, YoutubeCommentKind } from '@/api/models/youtube-research'
import { formatNumber } from '@/pages/search-performance/utils/format-snapshot-values'
import { CommentList } from '@/pages/youtube/components/chapters/customers/comment-list'
import { ListDialogButton } from '@/pages/youtube/components/chapters/customers/list-dialog-button'
import { COMMENT_KIND_LABELS } from '@/pages/youtube/utils/youtube-labels'

const OTHER_KINDS: YoutubeCommentKind[] = ['usage', 'praise', 'request', 'objection', 'criticism']

export function CommentDialogButtons({ comments }: { comments: YoutubeComment[] }) {
  return (
    <div className="flex flex-wrap gap-x-5 gap-y-1">
      {OTHER_KINDS.map((kind) => {
        const ofKind = comments.filter((comment) => comment.kind === kind)
        const label = COMMENT_KIND_LABELS[kind]
        return (
          ofKind.length > 0 && (
            <ListDialogButton key={kind} label={`${label} (${formatNumber(ofKind.length)})`} title={label}>
              <CommentList comments={ofKind} />
            </ListDialogButton>
          )
        )
      })}
      <ListDialogButton label={`ver todos os comentários (${formatNumber(comments.length)})`} title="Todos os comentários">
        <CommentList comments={comments} />
      </ListDialogButton>
    </div>
  )
}
