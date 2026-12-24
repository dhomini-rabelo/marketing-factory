import { z } from 'zod'
import {
  xFlag,
  xLimitsSchema,
  xMetricsSchema,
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
})

const mentionSearchSchema = z.object({
  query: xText,
  status: xText,
  resultsRead: xNumber,
  valid: xNumber,
})

const positioningClaimSchema = z.object({ text: xText, evidenceUrls: xTextList }).nullable()

const positioningSchema = z.object({
  promise: positioningClaimSchema,
  audience: positioningClaimSchema,
  proof: positioningClaimSchema,
  difference: positioningClaimSchema,
})

const representativePostSchema = postSchema.pick({
  url: true,
  publishedAt: true,
  text: true,
  textTruncated: true,
  format: true,
  metrics: true,
  metricsApproximate: true,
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
  positioning: positioningSchema,
  summary: z.array(xSummaryItemSchema),
  representatives: z.array(representativeSchema),
  representativeSearch: z.object({ queries: xTextList, profilesOpened: xNumber }),
  limits: xLimitsSchema,
})
