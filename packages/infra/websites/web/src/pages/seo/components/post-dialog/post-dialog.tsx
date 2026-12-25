import { useParams } from 'react-router'
import { useDismissOnOutsideClick } from '@/layout/hooks/use-dismiss-on-outside-click'
import { PostStatusBadge } from '@/pages/seo/components/post-calendar/post-status-badge'
import { PostDialogBody } from '@/pages/seo/components/post-dialog/post-dialog-body'
import { formatCalendarDate } from '@/pages/search-performance/utils/format-snapshot-values'
import type { PlannedPost } from '@/pages/seo/utils/post-calendar-types'

type PostDialogProps = {
  post: PlannedPost
  onClose: () => void
}

export function PostDialog({ post, onClose }: PostDialogProps) {
  const { projectId = '' } = useParams()
  const panelRef = useDismissOnOutsideClick(true, onClose)

  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-ink/40 p-6">
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-label={`Post: ${post.title}`}
        className="flex max-h-[calc(100vh-3rem)] w-full max-w-3xl flex-col rounded-3 bg-card shadow-2"
      >
        <header className="flex items-start justify-between gap-3 px-5 py-4">
          <div className="grid gap-1.5">
            <h3 className="text-[15px] font-bold">{post.title}</h3>
            <p className="flex items-center gap-2 text-[12.5px] text-ink-3">
              <span>{formatCalendarDate(post.date)}</span>
              <PostStatusBadge isGenerated={post.isGenerated} />
            </p>
          </div>
          <button type="button" aria-label="Fechar" className="text-lg font-bold text-ink-3" onClick={onClose}>
            ×
          </button>
        </header>
        <div className="min-h-0 overflow-y-auto px-5 pb-5">
          <PostDialogBody projectId={projectId} post={post} />
        </div>
      </div>
    </div>
  )
}
