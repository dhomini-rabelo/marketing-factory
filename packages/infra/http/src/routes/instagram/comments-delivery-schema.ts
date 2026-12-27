import { z } from 'zod'
import { InstagramCommentKind } from '@domain/competitor-analysis'
import { instantSchema } from '@infra/http/routes/instagram/instagram-schemas'

const MAX_COMMENTS = 300
const MAX_TEXT = 2200
const MAX_SUBJECT = 200
const MAX_TOOL = 100
const MAX_REASON_FIELD = 150
const MAX_REASON = 300

const commentSchema = z.strictObject({
  number: z.number().int().positive(),
  text: z.string().max(MAX_TEXT),
  kind: z.enum(InstagramCommentKind),
  subject: z.string().max(MAX_SUBJECT).nullable(),
  toolMentioned: z.string().max(MAX_TOOL).nullable(),
})

export const instagramCommentsDeliverySchema = z.strictObject({
  readAt: instantSchema,
  comments: z.array(commentSchema).max(MAX_COMMENTS).nullable(),
  notMeasured: z.record(z.string().max(MAX_REASON_FIELD), z.string().max(MAX_REASON)).optional(),
})
