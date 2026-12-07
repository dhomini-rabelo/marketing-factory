export function formatCalendarDate(date: string): string {
  return date.split('-').reverse().join('/')
}
