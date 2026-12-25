import { useState } from 'react'
import { PostCalendarEmpty } from '@/pages/seo/components/post-calendar/post-calendar-empty'
import { PostCalendarError } from '@/pages/seo/components/post-calendar/post-calendar-error'
import { PostCalendarLoading } from '@/pages/seo/components/post-calendar/post-calendar-loading'
import { PostCalendarMissing } from '@/pages/seo/components/post-calendar/post-calendar-missing'
import { PostCalendarPlan } from '@/pages/seo/components/post-calendar/post-calendar-plan'
import { PostCalendarPromptCard } from '@/pages/seo/components/post-calendar/post-calendar-prompt-card'
import { PostCalendarSources } from '@/pages/seo/components/post-calendar/post-calendar-sources'
import { PostCalendarUnformatted } from '@/pages/seo/components/post-calendar/post-calendar-unformatted'
import { PostPromptCard } from '@/pages/seo/components/post-calendar/post-prompt-card'
import { PostDialog } from '@/pages/seo/components/post-dialog/post-dialog'
import { usePostCalendarData } from '@/pages/seo/hooks/use-post-calendar-data'
import type { PlannedPost } from '@/pages/seo/utils/post-calendar-types'

type PostCalendarPlanBlockProps = {
  projectId: string
}

export function PostCalendarPlanBlock({ projectId }: PostCalendarPlanBlockProps) {
  const { state, actions } = usePostCalendarData(projectId)
  const { result } = state
  const [openPost, setOpenPost] = useState<PlannedPost | null>(null)

  if (state.isLoading) return <PostCalendarLoading />
  if (state.isError) return <PostCalendarError onRetry={actions.refetch} />
  if (result === null) return <PostCalendarEmpty projectId={projectId} />
  if (result.kind === 'unformatted') return <PostCalendarUnformatted text={result.text} />

  return (
    <div className="grid gap-4">
      <PostCalendarMissing missing={result.calendar.missing} />
      <PostCalendarPlan calendar={result.calendar} onOpenPost={setOpenPost} />
      <PostCalendarSources sources={result.calendar.sources} />
      <div className="grid items-start gap-4 lg:grid-cols-2">
        <PostCalendarPromptCard projectId={projectId} title="Gerar o calendário de novo" variant="secondary" />
        <PostPromptCard projectId={projectId} />
      </div>
      {openPost && <PostDialog post={openPost} onClose={() => setOpenPost(null)} />}
    </div>
  )
}
