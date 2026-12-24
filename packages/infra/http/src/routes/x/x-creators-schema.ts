import { z } from 'zod'
import {
  xFlag,
  xLimitsSchema,
  xMetricsSchema,
  xNumber,
  xOptionalFlag,
  xOptionalNumber,
  xOptionalText,
  xSignalSchema,
  xSummaryItemSchema,
  xText,
  xTextList,
  xVideoSchema,
} from '@infra/http/routes/x/x-document-schemas'

const creatorSearchSchema = z.object({
  query: xText,
  half: xNumber,
  status: xText,
  resultsRead: xNumber,
  valid: xNumber,
})

const creatorVideoSchema = z.object({
  url: xText,
  publishedAt: xText,
  text: xText,
  textPt: xOptionalText,
  textTruncated: xFlag,
  metrics: xMetricsSchema,
  metricsApproximate: xFlag,
  durationSeconds: xOptionalNumber,
  tools: xTextList,
  approach: xText,
  disclosure: xText,
  disclosureEvidence: xOptionalText,
  hasAffiliateLink: xOptionalFlag,
  opened: xFlag,
  repliesRead: xNumber,
  video: xVideoSchema.nullable(),
})

const creatorSchema = z.object({
  handle: xText,
  profileUrl: xText,
  name: xOptionalText,
  bio: xOptionalText,
  followers: xOptionalNumber,
  followersApproximate: xFlag,
  language: xText,
  type: xText,
  typeReason: xText,
  angle: xOptionalText,
  fitForUs: xOptionalText,
  videos: z.array(creatorVideoSchema),
})

const outOfFilterSchema = z.object({
  url: xText,
  publishedAt: xText,
  text: xText,
  reason: xText,
  metrics: xMetricsSchema,
  metricsApproximate: xFlag,
})

export const xCreatorsBodySchema = z.object({
  collectedAt: xText,
  status: xText,
  searches: z.array(creatorSearchSchema),
  creators: z.array(creatorSchema),
  signals: z.array(xSignalSchema),
  summary: z.array(xSummaryItemSchema),
  approachNotes: z.array(z.object({ approach: xText, howItIsMade: xText })),
  outOfFilter: z.array(outOfFilterSchema),
  limits: xLimitsSchema,
})
