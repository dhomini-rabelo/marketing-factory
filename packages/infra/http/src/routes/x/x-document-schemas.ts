import { z } from 'zod'

export const xText = z.string()
export const xNumber = z.number()
export const xFlag = z.boolean()
export const xOptionalText = z.string().nullable()
export const xOptionalNumber = z.number().nullable()
export const xOptionalFlag = z.boolean().nullable()
export const xTextList = z.array(z.string())

export const xLimitsSchema = z.object({
  postsSeen: xNumber,
  notes: xOptionalText,
  missing: z.array(z.object({ field: xText, reason: xText })),
})

export const xMetricsSchema = z.object({
  views: xOptionalNumber,
  likes: xOptionalNumber,
  replies: xOptionalNumber,
  reposts: xOptionalNumber,
  bookmarks: xOptionalNumber,
})

export const xVideoSchema = z.object({
  watched: xText,
  firstScene: xOptionalText,
  firstLine: xOptionalText,
  beats: z.array(z.object({ second: xNumber, shows: xText })),
  productAppears: xOptionalFlag,
  productAtSecond: xOptionalNumber,
  captions: xOptionalFlag,
  person: xOptionalFlag,
  finalCta: xOptionalText,
})

export const xSignalSchema = z.object({
  id: xText,
  origin: xText,
  kind: xText,
  topic: xText,
  quote: xText,
  quotePt: xOptionalText,
  language: xOptionalText,
  date: xOptionalText,
  sourceUrl: xText,
  brandReplied: xOptionalFlag,
})

export const xSummaryItemSchema = z.object({
  claim: xText,
  evidenceUrls: xTextList,
  useForUs: xText,
})
