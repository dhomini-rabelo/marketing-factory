import { z } from 'zod'
import {
  InstagramAccountType,
  InstagramEndingType,
  InstagramFormat,
  InstagramLanguage,
  InstagramOpeningType,
  InstagramProductMoment,
  InstagramPublishedAtSource,
  InstagramSpeechOrText,
  InstagramTone,
  InstagramTopic,
  InstagramTopicOrigin,
  InstagramVideoKind,
  InstagramWhoAppears,
} from '@domain/competitor-analysis'
import {
  dateOrInstantSchema,
  instagramCollectionParamsSchema,
  instantSchema,
  nameSchema,
} from '@infra/http/routes/instagram/instagram-schemas'

const MAX_NARROW_SUBJECTS = 5
const MAX_SUBJECT = 100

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
  openingType: z.enum(InstagramOpeningType).nullable().optional(),
  opening: optionalTextSchema,
  structure: optionalTextSchema,
  whyItWorked: optionalTextSchema,
  comparedWith: optionalTextSchema,
  tone: z.enum(InstagramTone).nullable().optional(),
  usesHumor: z.boolean().nullable().optional(),
  videoKind: z.enum(InstagramVideoKind).nullable().optional(),
  productMoment: z.enum(InstagramProductMoment).nullable().optional(),
  whoAppears: z.enum(InstagramWhoAppears).nullable().optional(),
  speechOrText: z.enum(InstagramSpeechOrText).nullable().optional(),
  endingType: z.enum(InstagramEndingType).nullable().optional(),
  narrowSubjects: z
    .array(z.string().trim().min(1).max(MAX_SUBJECT))
    .max(MAX_NARROW_SUBJECTS)
    .nullable()
    .optional(),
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
