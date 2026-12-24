import { z } from 'zod'

const ISO_DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/

export const calendarProjectParamsSchema = z.object({ id: z.string() })

export const markCalendarPostBodySchema = z.object({
  date: z.string().regex(ISO_DATE_PATTERN),
  title: z.string().min(1),
  generated: z.boolean(),
})
