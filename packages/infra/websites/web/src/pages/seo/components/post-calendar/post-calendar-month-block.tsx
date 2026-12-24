import { PostCalendarEmptyPointer } from '@/pages/seo/components/post-calendar/post-calendar-empty-pointer'
import { PostCalendarError } from '@/pages/seo/components/post-calendar/post-calendar-error'
import { PostCalendarLoading } from '@/pages/seo/components/post-calendar/post-calendar-loading'
import { PostCalendarMonth } from '@/pages/seo/components/post-calendar/post-calendar-month'
import { PostCalendarUnformatted } from '@/pages/seo/components/post-calendar/post-calendar-unformatted'
import { usePostCalendarData } from '@/pages/seo/hooks/use-post-calendar-data'

type PostCalendarMonthBlockProps = {
  projectId: string
}

export function PostCalendarMonthBlock({ projectId }: PostCalendarMonthBlockProps) {
  const { state, actions } = usePostCalendarData(projectId)
  const { result } = state

  if (state.isLoading) return <PostCalendarLoading />
  if (state.isError) return <PostCalendarError onRetry={actions.refetch} />
  if (result === null) return <PostCalendarEmptyPointer />
  if (result.kind === 'unformatted') return <PostCalendarUnformatted />

  return <PostCalendarMonth calendar={result.calendar} />
}
