import { z } from 'zod'
import {
  xFlag,
  xLimitsSchema,
  xMetricsSchema,
  xNullishFlag,
  xNullishNumber,
  xNullishText,
  xNumber,
  xOptionalNumber,
  xOptionalText,
  xSignalSchema,
  xSummaryItemSchema,
  xText,
  xTextList,
  xVideoSchema,
} from '@infra/http/routes/x/x-document-schemas'

const dateRangeSchema = z.object({ start: xText, end: xText })

const profileSchema = z.object({
  status: xText,
  handle: xOptionalText,
  url: xOptionalText,
  handleSource: xOptionalText,
  handleEvidence: xOptionalText,
  displayName: xOptionalText,
  bio: xOptionalText,
  website: xOptionalText,
  joinedAt: xOptionalText,
  followers: xOptionalNumber,
  following: xOptionalNumber,
  totalPosts: xOptionalNumber,
  countsApproximate: xFlag,
  verification: xText,
})

const stagesSchema = z.object({
  recent: xText,
  best: xText,
  inside: xText,
  conversations: xText,
  mentions: xText,
  reputation: xNullishText,
  people: xText,
})

const recentSchema = z.object({
  start: xOptionalText,
  end: xOptionalText,
  oldestPostRead: xOptionalText,
  reachedLimit: xFlag,
  wasInterrupted: xFlag,
  isContinuous: xFlag,
})

const coverageSchema = dateRangeSchema.extend({
  quarter: xNumber,
  query: xOptionalText,
  method: xOptionalText,
  resultsRead: xNumber,
  valid: xNumber,
  status: xText,
  reachedLimit: xFlag,
})

const linkSchema = z.object({
  url: xText,
  destination: xOptionalText,
  placement: xText,
  offer: xOptionalText,
})

const postSchema = z.object({
  url: xText,
  publishedAt: xText,
  source: xText,
  text: xText,
  textPt: xOptionalText,
  textTruncated: xFlag,
  language: xOptionalText,
  format: xText,
  isThread: xFlag,
  threadLength: xOptionalNumber,
  videoDurationSeconds: xOptionalNumber,
  theme: xOptionalText,
  opening: xText,
  ctaType: xText,
  cta: xOptionalText,
  links: z.array(linkSchema),
  mentionedCompetitors: xTextList,
  isPinned: xFlag,
  isRepost: xFlag,
  metrics: xMetricsSchema,
  metricsApproximate: xFlag,
  opened: xFlag,
  repliesRead: xNumber,
  imageText: xOptionalText,
  structure: xOptionalText,
  promise: xOptionalText,
  whyItWorked: xOptionalText,
  video: xVideoSchema.nullable(),
  isReply: xNullishFlag,
  replyTo: z
    .object({
      url: xText,
      text: xNullishText,
      textPt: xNullishText,
      publishedAt: xNullishText,
    })
    .nullish(),
})

const mentionSchema = z.object({
  url: xText,
  publishedAt: xText,
  text: xText,
  textPt: xOptionalText,
  language: xOptionalText,
  stance: xText,
  rivals: xTextList,
  metrics: xMetricsSchema,
  metricsApproximate: xFlag,
  speaker: z.object({ interest: xText, relation: xText, evidence: xNullishText }).nullish(),
  switch: z
    .object({ from: xText, to: xNullishText, reason: xNullishText, status: xText })
    .nullish(),
  brandResponse: z
    .object({
      status: xText,
      by: xNullishText,
      date: xNullishText,
      url: xNullishText,
      text: xNullishText,
      textPt: xNullishText,
    })
    .nullish(),
  eventId: xNullishText,
})

const brandReplySearchSchema = z.object({
  query: xText,
  status: xText,
  resultsRead: xNumber,
  valid: xNumber,
  start: xNullishText,
  end: xNullishText,
  reachedLimit: xNullishFlag,
  outcome: xNullishText,
})

const mentionSearchSchema = brandReplySearchSchema.extend({ purpose: xNullishText })

const eventSchema = z.object({
  id: xText,
  kind: xText,
  date: xText,
  title: xText,
  evidenceUrls: xTextList,
})

const positioningClaimSchema = z.object({ text: xText, evidenceUrls: xTextList }).nullable()

const positioningSchema = z.object({
  promise: positioningClaimSchema,
  audience: positioningClaimSchema,
  proof: positioningClaimSchema,
  difference: positioningClaimSchema,
})

const representativePostSchema = postSchema
  .pick({
    url: true,
    publishedAt: true,
    text: true,
    textTruncated: true,
    format: true,
    metrics: true,
    metricsApproximate: true,
  })
  .extend({
    source: xNullishText,
    about: xNullishText,
    textPt: xNullishText,
    theme: xNullishText,
    opening: xNullishText,
    language: xNullishText,
    isThread: xNullishFlag,
    video: xVideoSchema.nullish(),
    opened: xNullishFlag,
    repliesRead: xNullishNumber,
    whyItWorked: xNullishText,
  })

const personReadingSchema = z.object({
  start: xText,
  end: xText,
  originalsRead: xNumber,
  reachedLimit: xFlag,
  isContinuous: xFlag,
})

const representativeSchema = z.object({
  handle: xText,
  name: xText,
  url: xText,
  role: xOptionalText,
  followers: xOptionalNumber,
  followersApproximate: xFlag,
  mainTopic: xOptionalText,
  evidenceType: xText,
  evidence: xText,
  evidenceUrl: xOptionalText,
  foundVia: xText,
  roleType: xNullishText,
  reading: personReadingSchema.nullish(),
  posts: z.array(representativePostSchema),
})

export const xCompetitorBodySchema = z.object({
  collectedAt: xText,
  status: xText,
  profile: profileSchema,
  period: dateRangeSchema,
  stages: stagesSchema,
  recent: recentSchema,
  coverage: z.array(coverageSchema),
  searchCheck: z.object({ status: xText, expected: xNumber, found: xNumber }),
  themes: z.array(z.object({ name: xText, description: xText })),
  posts: z.array(postSchema),
  signals: z.array(xSignalSchema),
  mentions: z.array(mentionSchema),
  mentionSearches: z.array(mentionSearchSchema),
  brandReplySearch: brandReplySearchSchema.nullish(),
  events: z.array(eventSchema).nullish(),
  positioning: positioningSchema,
  summary: z.array(xSummaryItemSchema),
  representatives: z.array(representativeSchema),
  representativeSearch: z.object({ queries: xTextList, profilesOpened: xNumber }),
  limits: xLimitsSchema,
})
