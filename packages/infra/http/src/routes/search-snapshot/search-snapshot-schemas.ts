import { z } from 'zod'
import { isRealDate } from '@infra/http/routes/seo/seo-schemas'

const calendarDaySchema = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/)
  .refine(isRealDate)

const metricsSchema = z.object({
  clicks: z.number(),
  impressions: z.number(),
  ctr: z.number(),
  position: z.number(),
})

export const searchSnapshotBodySchema = z.object({
  property: z.string().trim().min(1),
  collectedAt: calendarDaySchema,
  periodStart: calendarDaySchema,
  periodEnd: calendarDaySchema,
  totals: metricsSchema,
  queries: z.array(metricsSchema.extend({ query: z.string() })),
  pages: z.array(metricsSchema.extend({ page: z.string() })),
  indexing: z
    .object({
      indexed: z.number(),
      notIndexed: z.number(),
      reasons: z.array(z.object({ reason: z.string(), pages: z.number() })),
    })
    .nullable()
    .optional(),
})

export const searchSnapshotProjectParamsSchema = z.object({ id: z.string() })

export const searchSnapshotParamsSchema = searchSnapshotProjectParamsSchema.extend({
  snapshotId: z.string(),
})
