import { z } from 'zod'
import { InstagramOpenedBy } from '@domain/competitor-analysis'
import { isRealDate } from '@infra/http/routes/seo/seo-schemas'

export const instagramCollectionBodySchema = z.object({
  startedAt: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/)
    .refine(isRealDate),
  openedBy: z.enum(InstagramOpenedBy),
  startNew: z.boolean().optional(),
})

export const instagramProjectParamsSchema = z.object({ id: z.string() })

export const instagramCollectionParamsSchema = instagramProjectParamsSchema.extend({
  collectionId: z.string(),
})
