import { z } from 'zod'
import {
  xNumber,
  xOptionalNumber,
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
  title: xText,
  support: xText,
  forUs: xText,
  limit: xText,
  evidence: evidenceListSchema,
})

const gapSchema = z.object({
  title: xText,
  why: xText,
  strength: xText,
  evidence: evidenceListSchema,
})

const agendaItemSchema = z.object({
  title: xText,
  format: xText,
  durationSeconds: xOptionalNumber,
  opening: xText,
  successSignal: xText,
  evidence: evidenceListSchema,
})

const scriptSchema = z.object({
  agendaIndex: xNumber,
  scenes: z.array(
    z.object({ startSecond: xNumber, endSecond: xNumber, image: xText, line: xText }),
  ),
  measure: xText,
  toCheck: xTextList,
})

export const xSynthesisBodySchema = z.object({
  writtenAt: xText,
  conclusions: z.array(conclusionSchema),
  promiseGap: xOptionalText,
  gaps: z.array(gapSchema),
  agenda: z.array(agendaItemSchema),
  scripts: z.array(scriptSchema),
  avoid: z.array(z.object({ title: xText, reason: xText, evidence: evidenceListSchema })),
  creatorsToContact: z.array(
    z.object({ handle: xText, reason: xText, approach: xText, caution: xOptionalText }),
  ),
  conversations: z.array(
    z.object({ url: xText, reason: xText, draftReply: xText, caution: xOptionalText }),
  ),
})
