import { z } from 'zod'
import {
  xFlag,
  xLimitsSchema,
  xMetricsSchema,
  xNumber,
  xOptionalText,
  xSignalSchema,
  xText,
  xTextList,
} from '@infra/http/routes/x/x-document-schemas'

const categorySearchSchema = z.object({
  query: xText,
  kind: xText,
  language: xText,
  status: xText,
  resultsRead: xNumber,
  valid: xNumber,
})

const categoryRequestSchema = z.object({
  url: xText,
  publishedAt: xText,
  text: xText,
  textPt: xOptionalText,
  language: xOptionalText,
  need: xText,
  metrics: xMetricsSchema,
  metricsApproximate: xFlag,
})

const categoryPostSchema = z.object({
  url: xText,
  publishedAt: xText,
  text: xText,
  textPt: xOptionalText,
  textTruncated: xFlag,
  language: xOptionalText,
  theme: xOptionalText,
  opening: xText,
  format: xText,
  metrics: xMetricsSchema,
  metricsApproximate: xFlag,
})

const categoryTermSchema = z.object({
  term: xText,
  language: xText,
  quoteUrls: xTextList,
})

export const xCategoryBodySchema = z.object({
  collectedAt: xText,
  status: xText,
  searches: z.array(categorySearchSchema),
  signals: z.array(xSignalSchema),
  posts: z.array(categoryPostSchema),
  terms: z.array(categoryTermSchema),
  requests: z.array(categoryRequestSchema),
  limits: xLimitsSchema,
})
