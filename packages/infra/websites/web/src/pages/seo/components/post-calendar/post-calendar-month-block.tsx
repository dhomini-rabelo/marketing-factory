import { useState } from 'react'
import { GeneratedPostsList } from '@/pages/seo/components/post-calendar/generated-posts-list'
import { PostCalendarEmptyPointer } from '@/pages/seo/components/post-calendar/post-calendar-empty-pointer'
import { PostCalendarError } from '@/pages/seo/components/post-calendar/post-calendar-error'
import { PostCalendarLoading } from '@/pages/seo/components/post-calendar/post-calendar-loading'
import { PostCalendarMonth } from '@/pages/seo/components/post-calendar/post-calendar-month'
import { PostCalendarUnformatted } from '@/pages/seo/components/post-calendar/post-calendar-unformatted'
import { PostDialog } from '@/pages/seo/components/post-dialog/post-dialog'
import { usePostCalendarData } from '@/pages/seo/hooks/use-post-calendar-data'
import type { PlannedPost } from '@/pages/seo/utils/post-calendar-types'

type PostCalendarMonthBlockProps = {
  projectId: string
}

export function PostCalendarMonthBlock({ projectId }: PostCalendarMonthBlockProps) {
  const { state, actions } = usePostCalendarData(projectId)
  const [openPost, setOpenPost] = useState<PlannedPost | null>(null)
  const { result } = state

  if (state.isLoading) return <PostCalendarLoading />
  if (state.isError) return <PostCalendarError onRetry={actions.refetch} />
  if (result === null) return <PostCalendarEmptyPointer />
  if (result.kind === 'unformatted') return <PostCalendarUnformatted />

  return (
    <div className="grid gap-4">
      <PostCalendarMonth calendar={result.calendar} onOpenPost={setOpenPost} />
      <GeneratedPostsList projectId={projectId} posts={result.calendar.posts} onOpenPost={setOpenPost} />
      {openPost && <PostDialog post={openPost} onClose={() => setOpenPost(null)} />}
    </div>
  )
}
