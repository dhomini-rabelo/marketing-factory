import { z } from 'zod'
import { CALENDAR_POST_CONTENT_MAX_LENGTH } from '@domain/projects'

const ISO_DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/

export const calendarProjectParamsSchema = z.object({ id: z.string() })

export const markCalendarPostBodySchema = z.object({
  date: z.string().regex(ISO_DATE_PATTERN),
  title: z.string().min(1),
  generated: z.boolean(),
  content: z.string().min(1).max(CALENDAR_POST_CONTENT_MAX_LENGTH).optional(),
})

export const postImageQuerySchema = z.object({
  date: z.string().regex(ISO_DATE_PATTERN),
  title: z.string().min(1),
  slot: z.coerce.number().int(),
})
