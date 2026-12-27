import { z } from 'zod'
import { instagramCountSchema } from '@infra/http/routes/instagram/answer-delivery-schema'
import { nameSchema } from '@infra/http/routes/instagram/instagram-schemas'

const MAX_ID = 100
const MAX_TITLE = 500
const MAX_TEXT = 5000
const MAX_ITEMS = 500

const idSchema = nameSchema.max(MAX_ID)

const findingSchema = z.strictObject({
  title: nameSchema.max(MAX_TITLE),
  detail: z.string().max(MAX_TEXT).nullable(),
  postCodes: z.array(idSchema).max(MAX_ITEMS),
  counts: z.array(instagramCountSchema).max(MAX_ITEMS),
})

export const instagramSummaryDeliverySchema = z.strictObject({
  title: nameSchema.max(MAX_TITLE),
  paragraph: nameSchema.max(MAX_TEXT),
  questionIds: z.array(idSchema).max(MAX_ITEMS),
  findings: z.array(findingSchema).max(MAX_ITEMS),
})
