import { HOT_NEWS_WINDOW_DAYS } from '@/layout/utils/prompts/hot-news-limits'

export function shouldRemindHotNews(daysSinceResearch: number): boolean {
  return daysSinceResearch > HOT_NEWS_WINDOW_DAYS
}

export function isNewsNewerThanCalendar(researchedAt: string, calendarGeneratedAt: string): boolean {
  return researchedAt > calendarGeneratedAt
}

export function countUnverifiedNews(items: { isVerified: boolean }[]): number {
  return items.filter((item) => !item.isVerified).length
}
