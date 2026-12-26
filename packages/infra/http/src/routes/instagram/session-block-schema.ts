import { z } from 'zod'
import {
  InstagramFormat,
  InstagramHashtagStatus,
  InstagramLanguage,
  InstagramLinkOrigin,
  InstagramPlace,
  InstagramRecordType,
  InstagramTopic,
} from '@domain/competitor-analysis'
import { instagramCollectionParamsSchema } from '@infra/http/routes/instagram/instagram-schemas'
import { isRealDate } from '@infra/http/routes/seo/seo-schemas'

const stepSchema = z.union([z.literal(1), z.literal(2)])

const positiveIntegerSchema = z.number().int().positive()

const countSchema = z.number().int().nonnegative()

const nameSchema = z.string().min(1)

const dateSchema = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/)
  .refine(isRealDate)

const optionalTextSchema = z.string().nullable().optional()

const languageSchema = z.enum(InstagramLanguage).nullable().optional()

const pageSchema = z.strictObject({
  number: positiveIntegerSchema,
  url: nameSchema,
  place: z.enum(InstagramPlace),
})

const hashtagRecordSchema = z.strictObject({
  type: z.literal(InstagramRecordType.HASHTAG),
  tag: nameSchema,
  topic: z.enum(InstagramTopic),
  language: languageSchema,
  status: z.enum(InstagramHashtagStatus),
  reason: optionalTextSchema,
})

const profileRecordSchema = z.strictObject({
  type: z.literal(InstagramRecordType.PROFILE),
  handle: nameSchema,
  competitorId: optionalTextSchema,
  confirmationEvidence: optionalTextSchema,
  language: languageSchema,
  followers: countSchema.nullable().optional(),
  followersReadAt: dateSchema.nullable().optional(),
  followersSource: optionalTextSchema,
  notMeasured: z.record(z.string(), z.string()).optional(),
})

const openedVideoSchema = z.strictObject({
  author: optionalTextSchema,
  publishedAtText: optionalTextSchema,
  language: languageSchema,
  likesText: optionalTextSchema,
  commentsText: optionalTextSchema,
  matchesTopic: z.boolean().nullable().optional(),
  reason: optionalTextSchema,
  caption: optionalTextSchema,
})

const linkRecordSchema = z.strictObject({
  type: z.literal(InstagramRecordType.LINK),
  origin: z.enum(InstagramLinkOrigin),
  source: nameSchema,
  position: positiveIntegerSchema,
  format: z.enum(InstagramFormat),
  link: nameSchema,
  videoTabViews: countSchema.nullable().optional(),
  videoTabViewsReason: optionalTextSchema,
  openedVideo: openedVideoSchema.nullable().optional(),
})

export const instagramSessionBlockSchema = z.strictObject({
  collectionStartedAt: dateSchema,
  step: stepSchema,
  session: positiveIntegerSchema,
  readAt: z.iso.datetime({ offset: true }),
  pages: z.array(pageSchema).default([]),
  records: z
    .array(
      z.discriminatedUnion('type', [hashtagRecordSchema, profileRecordSchema, linkRecordSchema]),
    )
    .default([]),
  notMeasured: z.array(z.strictObject({ item: nameSchema, reason: nameSchema })).default([]),
  notice: z.string().nullable().default(null),
  missing: z.array(z.strictObject({ part: nameSchema, reason: nameSchema })).default([]),
  recordCount: z.number().optional().catch(undefined),
  end: z.boolean().optional().catch(undefined),
})

export const instagramSessionParamsSchema = instagramCollectionParamsSchema.extend({
  step: z.coerce.number().pipe(stepSchema),
  number: z.coerce.number().pipe(positiveIntegerSchema),
})
