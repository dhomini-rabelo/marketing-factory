import { z } from 'zod'
import {
  xOptionalText,
  xText,
  xTextList,
} from '@infra/http/routes/x/x-document-schemas'

const evidenceListSchema = z.array(
  z.object({
    kind: xText,
    url: xText.optional(),
    source: xText.optional(),
    competitor: xOptionalText.optional(),
    id: xText.optional(),
    key: xText.optional(),
  }),
)

const conclusionSchema = z.object({
  chapter: xText,
  title: xText,
  support: xText,
  certainty: xText,
  certaintyReason: xText,
  limit: xText,
  evidence: evidenceListSchema,
})

const gapSchema = z.object({
  title: xText,
  why: xText,
  strength: xText,
  couldBeWrong: xText,
  evidence: evidenceListSchema,
})

export const xSynthesisBodySchema = z.object({
  writtenAt: xText,
  conclusions: z.array(conclusionSchema),
  publicQuotes: xTextList,
  promiseGap: xOptionalText,
  gaps: z.array(gapSchema),
  saturated: z.array(z.object({ title: xText, why: xText, evidence: evidenceListSchema })),
})
