import { z } from 'zod'
import { dateSchema, urlSchema } from '@infra/http/routes/linkedin/linkedin-schemas'

const MAX_FOLDER = 200
const MAX_COMPETITORS = 20
const MAX_COMPETITOR_NAME = 120
const MAX_SCHEMA = 60
const MAX_QUESTION = 300
const MAX_ANSWER = 1500
const MAX_CERTAINTY_REASON = 600
const MAX_UNKNOWNS = 12
const MAX_UNKNOWN_ITEM = 300
const MAX_CONCLUSIONS = 15
const MAX_CONCLUSION_TEXT = 800
const MAX_EVIDENCES = 12
const MAX_BLOCK_EVIDENCES = 10
const MAX_EVIDENCE_STATEMENT = 600
const MAX_EVIDENCE_REF = 20
const MAX_BASE_FILES = 12
const MAX_FILE_NAME = 200
const MAX_FILE_USE = 500
const MAX_SAMPLES = 20
const MAX_SAMPLE_ROWS = 20
const MAX_SAMPLE_LABEL = 120
const MAX_SAMPLE_VALUE = 300
const MAX_SECTIONS = 12
const MAX_SECTION_ID = 60
const MAX_SECTION_TITLE = 120
const MAX_SECTION_BLOCKS = 60
const MAX_CROSS_BLOCKS = 40
const MAX_BLOCK_TEXT = 1500
const MAX_CAPTION = 200
const MAX_TABLE_COLUMNS = 12
const MAX_TABLE_COLUMN = 80
const MAX_TABLE_ROWS = 40
const MAX_TABLE_CELL = 300
const MAX_RECOMMENDATION_INTRO = 1500
const MAX_RECOMMENDATION_ITEMS = 12
const MAX_RECOMMENDATION_TITLE = 200
const MAX_RECOMMENDATION_TEXT = 800
const MAX_CONFIDENCE_ROWS = 20
const MAX_CONFIDENCE_CELL = 300
const MAX_CONFIDENCE_LEVEL = 60
const MAX_NULL_FIELDS = 2000
const MAX_LISTED_TEXTS = 20
const MAX_LISTED_TEXT = 600
const MAX_MISSING = 20
const MAX_MISSING_TITLE = 200
const MAX_MISSING_ANSWERS = 400

const certaintySchema = z.enum(['alta', 'média', 'baixa'])
const findingKindSchema = z.enum(['fact', 'inference', 'unknown'])

const evidenceSchema = z.object({
  statement: z.string().max(MAX_EVIDENCE_STATEMENT),
  ref: z.string().max(MAX_EVIDENCE_REF).optional(),
  url: urlSchema.optional(),
  competitor: z.string().max(MAX_COMPETITOR_NAME).optional(),
})

const blockSchema = z.discriminatedUnion('type', [
  z.object({
    type: z.literal('finding'),
    kind: findingKindSchema,
    text: z.string().max(MAX_BLOCK_TEXT),
    evidences: z.array(evidenceSchema).max(MAX_BLOCK_EVIDENCES).optional(),
  }),
  z.object({
    type: z.literal('table'),
    caption: z.string().max(MAX_CAPTION).optional(),
    columns: z.array(z.string().max(MAX_TABLE_COLUMN)).max(MAX_TABLE_COLUMNS),
    rows: z
      .array(z.array(z.string().max(MAX_TABLE_CELL)).max(MAX_TABLE_COLUMNS))
      .max(MAX_TABLE_ROWS),
  }),
  z.object({ type: z.literal('note'), text: z.string().max(MAX_BLOCK_TEXT) }),
])

const openingSchema = z.object({
  question: z.string().max(MAX_QUESTION),
  answer: z.string().max(MAX_ANSWER),
  certainty: certaintySchema,
  certaintyReason: z.string().max(MAX_CERTAINTY_REASON).default(''),
  unknowns: z
    .array(
      z.object({
        item: z.string().max(MAX_UNKNOWN_ITEM),
        searchedIn: z.string().max(MAX_UNKNOWN_ITEM).default(''),
      }),
    )
    .max(MAX_UNKNOWNS)
    .default([]),
})

const conclusionSchema = z.object({
  text: z.string().max(MAX_CONCLUSION_TEXT),
  kind: findingKindSchema,
  certainty: certaintySchema,
  evidences: z.array(evidenceSchema).max(MAX_EVIDENCES).default([]),
})

const baseSchema = z.object({
  files: z
    .array(z.object({ name: z.string().max(MAX_FILE_NAME), use: z.string().max(MAX_FILE_USE) }))
    .max(MAX_BASE_FILES)
    .default([]),
  samples: z
    .array(
      z.object({
        competitor: z.string().max(MAX_COMPETITOR_NAME),
        rows: z
          .array(
            z.object({
              label: z.string().max(MAX_SAMPLE_LABEL),
              value: z.string().max(MAX_SAMPLE_VALUE),
            }),
          )
          .max(MAX_SAMPLE_ROWS),
      }),
    )
    .max(MAX_SAMPLES)
    .default([]),
})

const competitorReportSchema = z.object({
  competitor: z.string().max(MAX_COMPETITOR_NAME),
  sections: z
    .array(
      z.object({
        id: z.string().max(MAX_SECTION_ID),
        title: z.string().max(MAX_SECTION_TITLE),
        blocks: z.array(blockSchema).max(MAX_SECTION_BLOCKS),
      }),
    )
    .max(MAX_SECTIONS),
})

const crossCompetitorSchema = z.object({
  status: z.enum(['not_possible', 'done']),
  blocks: z.array(blockSchema).max(MAX_CROSS_BLOCKS).default([]),
})

const recommendationSchema = z.object({
  intro: z.string().max(MAX_RECOMMENDATION_INTRO).default(''),
  items: z
    .array(
      z.object({
        title: z.string().max(MAX_RECOMMENDATION_TITLE),
        kind: z.enum(['hypothesis', 'gap']),
        text: z.string().max(MAX_RECOMMENDATION_TEXT),
        evidence: z.string().max(MAX_RECOMMENDATION_TEXT),
        test: z.string().max(MAX_RECOMMENDATION_TEXT).optional(),
      }),
    )
    .max(MAX_RECOMMENDATION_ITEMS)
    .default([]),
})

const confidenceSchema = z.object({
  rows: z
    .array(
      z.object({
        claim: z.string().max(MAX_CONFIDENCE_CELL),
        sample: z.string().max(MAX_CONFIDENCE_CELL),
        level: z.string().max(MAX_CONFIDENCE_LEVEL),
        reason: z.string().max(MAX_CONFIDENCE_CELL),
      }),
    )
    .max(MAX_CONFIDENCE_ROWS)
    .default([]),
  nullFields: z.string().max(MAX_NULL_FIELDS).nullable().default(null),
  divergences: z.array(z.string().max(MAX_LISTED_TEXT)).max(MAX_LISTED_TEXTS).default([]),
})

const missingSchema = z.object({
  title: z.string().max(MAX_MISSING_TITLE),
  text: z.string().max(MAX_RECOMMENDATION_TEXT),
  answers: z.string().max(MAX_MISSING_ANSWERS).default(''),
})

const competitorNameSchema = z.string().max(MAX_COMPETITOR_NAME)

export const linkedinAnalysisBodySchema = z.object({
  schema: z.string().min(1).max(MAX_SCHEMA),
  analyzedAt: dateSchema,
  collectedAt: dateSchema,
  collectionFolder: z.string().max(MAX_FOLDER).default(''),
  competitors: z.array(competitorNameSchema).min(1).max(MAX_COMPETITORS),
  missingCompetitors: z.array(competitorNameSchema).max(MAX_COMPETITORS).default([]),
  opening: openingSchema,
  conclusions: z.array(conclusionSchema).min(1).max(MAX_CONCLUSIONS),
  base: baseSchema.default({ files: [], samples: [] }),
  competitorReports: z.array(competitorReportSchema).max(MAX_COMPETITORS).default([]),
  crossCompetitor: crossCompetitorSchema.default({ status: 'not_possible', blocks: [] }),
  recommendation: recommendationSchema.default({ intro: '', items: [] }),
  confidence: confidenceSchema.default({ rows: [], nullFields: null, divergences: [] }),
  missing: z.array(missingSchema).max(MAX_MISSING).default([]),
  assumptions: z.array(z.string().max(MAX_LISTED_TEXT)).max(MAX_LISTED_TEXTS).default([]),
})
