import type { CalendarPostImage } from '@/api/models/calendar-post'

export type PostImagesOwner = {
  projectId: string
  date: string
  title: string
  savedImages: CalendarPostImage[]
}
