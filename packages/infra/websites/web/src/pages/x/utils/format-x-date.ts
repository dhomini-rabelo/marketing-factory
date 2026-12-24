export function formatXDate(isoDate: string): string {
  const [year, month, day] = isoDate.slice(0, 10).split('-')
  return [day, month, year].filter(Boolean).join('/')
}

export function formatXDayMonth(isoDate: string): string {
  return formatXDate(isoDate).slice(0, 5)
}
