export type PlannedPost = {
  date: string
  channel: 'blog' | 'site'
  title: string
  mainQuery: string
  intent: string
  type: string
  reason: string
  newsUrl: string | null
}

export type PostChannel = PlannedPost['channel']

export type PostCalendar = {
  generatedAt: string
  posts: PlannedPost[]
  sources: string[]
  missing: string[]
}

export type PostCalendarParseResult =
  | { kind: 'parsed'; calendar: PostCalendar }
  | { kind: 'unformatted'; text: string }
