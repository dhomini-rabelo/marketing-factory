import { z } from 'zod'
import {
  InstagramAnswerState,
  InstagramCertaintyLevel,
  InstagramExternalMarket,
} from '@domain/competitor-analysis'
import { nameSchema } from '@infra/http/routes/instagram/instagram-schemas'

const MAX_ID = 100
const MAX_LABEL = 500
const MAX_TEXT = 5000
const MAX_ITEMS = 500
const MAX_ANSWER_TEXTS = 10
const MAX_VISUALS = 20

const idSchema = nameSchema.max(MAX_ID)
const labelSchema = nameSchema.max(MAX_LABEL)
const textSchema = nameSchema.max(MAX_TEXT)
const optionalTextSchema = z.string().max(MAX_TEXT).nullable()
const postCodesSchema = z.array(idSchema).max(MAX_ITEMS)

export const instagramCountSchema = z.strictObject({
  id: idSchema,
  group: postCodesSchema,
  total: postCodesSchema,
})

const sourcesSchema = z.strictObject({
  posts: postCodesSchema,
  facts: z.array(idSchema).max(MAX_ITEMS),
  creators: z.array(idSchema).max(MAX_ITEMS),
  profiles: z.array(idSchema).max(MAX_ITEMS),
  comments: z
    .array(
      z.strictObject({
        postCode: idSchema,
        number: z.number().int().positive(),
      }),
    )
    .max(MAX_ITEMS),
})

const patternSchema = z.strictObject({
  title: textSchema,
  detail: optionalTextSchema,
  postCodes: postCodesSchema,
  countId: idSchema.nullable(),
})

const postRowSourceSchema = z.strictObject({ post: idSchema })
const factRowSourceSchema = z.strictObject({ fact: idSchema })

const visualShape = {
  title: labelSchema,
  note: optionalTextSchema,
}

const tableSchema = z.strictObject({
  ...visualShape,
  kind: z.literal('table'),
  columns: z
    .array(z.strictObject({ label: labelSchema, width: z.number().nullable() }))
    .max(MAX_ITEMS),
  rows: z
    .array(
      z.strictObject({
        id: idSchema,
        cells: z.array(z.string().max(MAX_TEXT)).max(MAX_ITEMS),
        source: z
          .union([
            postRowSourceSchema,
            factRowSourceSchema,
            z.strictObject({ creator: idSchema }),
            z.strictObject({ profile: idSchema }),
          ])
          .nullable(),
      }),
    )
    .max(MAX_ITEMS),
})

const barsSchema = z.strictObject({
  ...visualShape,
  kind: z.literal('bars'),
  sample: textSchema,
  bars: z
    .array(
      z.strictObject({
        label: labelSchema,
        value: z.number(),
        display: labelSchema,
        note: optionalTextSchema,
      }),
    )
    .max(MAX_ITEMS),
})

const comparisonSideSchema = z.strictObject({
  label: labelSchema,
  entries: z
    .array(
      z.strictObject({
        tag: z.string().max(MAX_LABEL).nullable(),
        title: textSchema,
        detail: textSchema,
      }),
    )
    .max(MAX_ITEMS),
})

const comparisonSchema = z.strictObject({
  ...visualShape,
  kind: z.literal('comparison'),
  sides: z.tuple([comparisonSideSchema, comparisonSideSchema]),
})

const quotesSchema = z.strictObject({
  ...visualShape,
  kind: z.literal('quotes'),
  quotes: z
    .array(
      z.strictObject({
        id: idSchema,
        source: z.union([postRowSourceSchema, factRowSourceSchema]),
        text: optionalTextSchema,
        translation: optionalTextSchema,
        context: textSchema,
      }),
    )
    .max(MAX_ITEMS),
})

const videosSchema = z.strictObject({
  ...visualShape,
  kind: z.literal('videos'),
  postCodes: postCodesSchema,
})

export const instagramAnswerDeliverySchema = z.strictObject({
  state: z.enum(InstagramAnswerState),
  answers: z
    .array(
      z.strictObject({
        market: z.enum(InstagramExternalMarket),
        text: textSchema,
      }),
    )
    .max(MAX_ANSWER_TEXTS),
  shortAnswer: z.string().max(MAX_TEXT).nullable(),
  certainty: z
    .strictObject({
      level: z.enum(InstagramCertaintyLevel),
      reason: textSchema,
    })
    .nullable(),
  sources: sourcesSchema,
  counts: z.array(instagramCountSchema).max(MAX_ITEMS),
  patterns: z.array(patternSchema).max(MAX_ITEMS),
  visuals: z
    .array(
      z.discriminatedUnion('kind', [
        tableSchema,
        barsSchema,
        comparisonSchema,
        quotesSchema,
        videosSchema,
      ]),
    )
    .max(MAX_VISUALS),
  unanswered: z
    .array(
      z.strictObject({
        item: textSchema,
        reason: textSchema,
        step: z.union([z.literal(1), z.literal(2)]).nullable(),
      }),
    )
    .max(MAX_ITEMS),
})
