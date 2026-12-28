import { z } from 'zod'
import { ResearchMaterialKind, ResearchName } from '@domain/competitor-analysis'
import { count, day, listOf, shortText, webUrl } from '@infra/http/routes/research/research-fields'
import {
  MAXIMUM_BATCH_ITEMS,
  MAXIMUM_COMMENT_TEXT_LENGTH,
  MAXIMUM_DETAIL_LENGTH,
  MAXIMUM_DETAILS,
  MAXIMUM_ENTRIES,
  MAXIMUM_SEGMENT_TEXT_LENGTH,
  MAXIMUM_TITLE_LENGTH,
} from '@infra/http/routes/research-material/utils/research-material-limits'

const transcriptDataSchema = z.strictObject({
  language: shortText.nullable(),
  origin: shortText.nullable(),
  segments: listOf(
    z.strictObject({ startSeconds: z.number().min(0), text: z.string().max(MAXIMUM_SEGMENT_TEXT_LENGTH) }),
    MAXIMUM_ENTRIES,
  ),
})

const commentSchema = z.strictObject({
  position: count,
  text: z.string().max(MAXIMUM_COMMENT_TEXT_LENGTH),
  likes: count.nullable(),
  isReply: z.boolean(),
  isFromChannelOwner: z.boolean(),
  publishedAt: shortText.nullable(),
})

const commentsDataSchema = z.strictObject({ comments: listOf(commentSchema, MAXIMUM_ENTRIES) })

const detailSchema = z.strictObject({
  label: shortText,
  value: z.union([z.string().max(MAXIMUM_DETAIL_LENGTH), z.number(), z.boolean(), z.null()]),
})

const detailsDataSchema = z.strictObject({ details: listOf(detailSchema, MAXIMUM_DETAILS) })

const itemFields = {
  itemKey: shortText,
  title: z.string().min(1).max(MAXIMUM_TITLE_LENGTH).nullable(),
  link: webUrl.nullable(),
  collectedAt: day.nullable(),
}

export const researchMaterialItemSchema = z.discriminatedUnion('kind', [
  z.strictObject({
    ...itemFields,
    kind: z.literal(ResearchMaterialKind.TRANSCRIPT),
    data: transcriptDataSchema,
  }),
  z.strictObject({
    ...itemFields,
    kind: z.literal(ResearchMaterialKind.COMMENTS),
    data: commentsDataSchema,
  }),
  z.strictObject({
    ...itemFields,
    kind: z.enum(ResearchMaterialKind).exclude(['TRANSCRIPT', 'COMMENTS']),
    data: detailsDataSchema,
  }),
])

export const researchMaterialsParamsSchema = z.object({ id: z.string(), research: z.enum(ResearchName) })

export const researchMaterialParamsSchema = researchMaterialsParamsSchema.extend({ materialId: z.string() })

export const researchMaterialsBodySchema = z.strictObject({
  items: listOf(researchMaterialItemSchema, MAXIMUM_BATCH_ITEMS),
})

export const researchMaterialsQuerySchema = z.object({
  kind: z.enum(ResearchMaterialKind),
  offset: z.coerce.number().int().min(0).default(0),
})
