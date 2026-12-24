export function buildPostKey(date: string, title: string): string {
  return `${date}|${title}`
}
