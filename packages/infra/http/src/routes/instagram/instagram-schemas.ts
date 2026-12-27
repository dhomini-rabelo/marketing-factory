import { z } from 'zod'
import { InstagramOpenedBy } from '@domain/competitor-analysis'
import { isRealDate } from '@infra/http/routes/seo/seo-schemas'

export const dateSchema = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/)
  .refine(isRealDate)

export const instantSchema = z.iso.datetime({ offset: true })

export const dateOrInstantSchema = z.union([dateSchema, instantSchema])

export const nameSchema = z.string().min(1)

export const instagramCollectionBodySchema = z.object({
  startedAt: dateSchema,
  openedBy: z.enum(InstagramOpenedBy),
  startNew: z.boolean().optional(),
})

export const instagramProjectParamsSchema = z.object({ id: z.string() })

export const instagramCollectionParamsSchema = instagramProjectParamsSchema.extend({
  collectionId: z.string(),
})

export const instagramAnswerParamsSchema = instagramCollectionParamsSchema.extend({
  questionId: z.string(),
})
