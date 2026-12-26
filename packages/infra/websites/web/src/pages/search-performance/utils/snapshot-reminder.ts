export const REMINDER_AFTER_DAYS = 30

const MILLISECONDS_PER_DAY = 24 * 60 * 60 * 1000

export function countDaysSince(collectedAt: string, now: Date): number {
  const today = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate())
  return Math.round((today - Date.parse(collectedAt)) / MILLISECONDS_PER_DAY)
}

export function shouldShowReminder(days: number): boolean {
  return days > REMINDER_AFTER_DAYS
}
