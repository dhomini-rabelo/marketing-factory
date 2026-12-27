import { z } from 'zod'
import {
  INSTAGRAM_QUESTION_IDS,
  InstagramExternalExcerptKind,
  InstagramExternalMarket,
  InstagramExternalPageKind,
  InstagramSheetField,
} from '@domain/competitor-analysis'
import { instantSchema, nameSchema } from '@infra/http/routes/instagram/instagram-schemas'

const MAX_URL = 1000
const MAX_PUBLISHER = 200
const MAX_UNAVAILABLE_REASON = 300
const MAX_FACTS = 50
const MAX_FACT_ID = 100
const MAX_STATEMENT = 600
const MAX_EXCERPT = 600
const MAX_FIGURE = 300
const MAX_SAMPLE = 500
const MAX_PUBLISHED_AT = 100
const MAX_QUESTION_ID = 10
const MAX_REASON_FIELD = 150
const MAX_REASON = 300
const MAX_COMPETITOR_ID = 200
const MAX_SUBJECT = 100

function makeOptionalTextSchema(maxLength: number) {
  return z.string().max(maxLength).nullable().optional()
}

const brandSchema = z.strictObject({
  competitorId: nameSchema.max(MAX_COMPETITOR_ID),
  fields: z.array(z.enum(InstagramSheetField)).min(1),
})

const factSchema = z.strictObject({
  id: nameSchema.max(MAX_FACT_ID),
  statement: nameSchema.max(MAX_STATEMENT),
  excerpt: nameSchema.max(MAX_EXCERPT),
  excerptKind: z.enum(InstagramExternalExcerptKind),
  figure: makeOptionalTextSchema(MAX_FIGURE),
  sample: makeOptionalTextSchema(MAX_SAMPLE),
  publishedAt: makeOptionalTextSchema(MAX_PUBLISHED_AT),
  market: z.enum(InstagramExternalMarket).nullable().optional(),
  isSelfDeclared: z.boolean().nullable().optional(),
  questionIds: z.array(z.string().max(MAX_QUESTION_ID)).max(INSTAGRAM_QUESTION_IDS.length),
  brand: brandSchema.nullable().optional(),
  subject: makeOptionalTextSchema(MAX_SUBJECT),
  subjectMentions: z.number().int().positive().nullable().optional(),
})

export const instagramExternalPageDeliverySchema = z.strictObject({
  url: nameSchema.max(MAX_URL),
  readAt: instantSchema,
  kind: z.enum(InstagramExternalPageKind),
  publisher: makeOptionalTextSchema(MAX_PUBLISHER),
  unavailableReason: makeOptionalTextSchema(MAX_UNAVAILABLE_REASON),
  facts: z.array(factSchema).max(MAX_FACTS),
  notMeasured: z.record(z.string().max(MAX_REASON_FIELD), z.string().max(MAX_REASON)).optional(),
})
