import { ID } from '@domain/base'

export interface CalendarPost {
  projectId: ID
  date: string
  title: string
  content: string
  updatedAt: Date
}
