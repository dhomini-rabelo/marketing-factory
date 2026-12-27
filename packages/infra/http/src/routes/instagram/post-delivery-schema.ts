import { z } from 'zod'
import {
  InstagramAccountType,
  InstagramFormat,
  InstagramLanguage,
  InstagramPublishedAtSource,
  InstagramTone,
  InstagramTopic,
  InstagramTopicOrigin,
  InstagramVideoKind,
} from '@domain/competitor-analysis'
import {
  dateOrInstantSchema,
  instagramCollectionParamsSchema,
  instantSchema,
  nameSchema,
} from '@infra/http/routes/instagram/instagram-schemas'

const countSchema = z.number().int().nonnegative().nullable().optional()

const optionalTextSchema = z.string().nullable().optional()

const optionalListSchema = z.array(z.string()).nullable().optional()

const speechSegmentSchema = z.strictObject({
  startSeconds: z.number().nonnegative(),
  endSeconds: z.number().nonnegative(),
  text: z.string(),
})

const topicSchema = z.strictObject({
  topic: z.enum(InstagramTopic),
  confirmed: z.boolean(),
  reason: z.string().trim().min(1),
  origin: z.enum(InstagramTopicOrigin),
  source: nameSchema,
})

const factsSchema = z.strictObject({
  followers: countSchema,
  publicPageViews: countSchema,
  likes: countSchema,
  comments: countSchema,
  durationSeconds: z.number().nonnegative().nullable().optional(),
  firstSentence: optionalTextSchema,
  caption: optionalTextSchema,
  captionHashtags: optionalListSchema,
  mentionedBrands: optionalListSchema,
  screenText: optionalTextSchema,
  whatHappens: optionalTextSchema,
  ending: optionalTextSchema,
  speechLanguage: optionalTextSchema,
  speech: z.array(speechSegmentSchema).nullable().optional(),
  asksForWordComment: z.boolean().nullable().optional(),
})

const claudeReadingSchema = z.strictObject({
  openingType: optionalTextSchema,
  opening: optionalTextSchema,
  structure: optionalTextSchema,
  whyItWorked: optionalTextSchema,
  comparedWith: optionalTextSchema,
  tone: z.enum(InstagramTone).nullable().optional(),
  usesHumor: z.boolean().nullable().optional(),
  videoKind: z.enum(InstagramVideoKind).nullable().optional(),
})

export const instagramPostDeliverySchema = z.strictObject({
  link: nameSchema,
  readAt: instantSchema,
  account: nameSchema.nullable().optional(),
  accountType: z.enum(InstagramAccountType).nullable().optional(),
  language: z.enum(InstagramLanguage).nullable().optional(),
  publishedAt: dateOrInstantSchema,
  publishedAtSource: z.enum(InstagramPublishedAtSource),
  format: z.enum(InstagramFormat),
  unavailableSince: dateOrInstantSchema.nullable().optional(),
  topics: z.array(topicSchema).optional(),
  facts: factsSchema.optional(),
  claudeReading: claudeReadingSchema.optional(),
  notMeasured: z.record(z.string(), z.string()).optional(),
})

export const instagramPostParamsSchema = instagramCollectionParamsSchema.extend({
  code: z.string(),
})
