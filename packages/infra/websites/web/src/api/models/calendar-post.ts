export type CalendarPostImage = {
  slot: number
  mime: string
  size: number
}

export type CalendarPostContent = {
  date: string
  title: string
  content: string
  updatedAt: string
  images: CalendarPostImage[]
}
