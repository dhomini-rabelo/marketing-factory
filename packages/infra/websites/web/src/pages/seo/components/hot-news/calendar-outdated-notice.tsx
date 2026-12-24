import { CalendarOutdatedWarning } from '@/pages/seo/components/hot-news/calendar-outdated-warning'
import { useHotNewsData } from '@/pages/seo/hooks/use-hot-news-data'
import { usePostCalendarData } from '@/pages/seo/hooks/use-post-calendar-data'
import { isNewsNewerThanCalendar } from '@/pages/seo/utils/hot-news-rules'

type CalendarOutdatedNoticeProps = {
  projectId: string
}

export function CalendarOutdatedNotice({ projectId }: CalendarOutdatedNoticeProps) {
  const news = useHotNewsData(projectId).state
  const calendar = usePostCalendarData(projectId).state

  if (news.result?.kind !== 'parsed' || calendar.result?.kind !== 'parsed') return null
  const { researchedAt } = news.result.research
  const { generatedAt } = calendar.result.calendar
  if (!isNewsNewerThanCalendar(researchedAt, generatedAt)) return null

  return <CalendarOutdatedWarning projectId={projectId} researchedAt={researchedAt} calendarGeneratedAt={generatedAt} />
}
