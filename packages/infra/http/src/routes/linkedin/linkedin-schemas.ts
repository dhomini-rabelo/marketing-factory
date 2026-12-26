import { z } from 'zod'

const MAX_POSTS = 50
const MAX_POST_TEXT = 1500
const MAX_POST_LINKS = 10
const MAX_POST_HASHTAGS = 15
const MAX_HASHTAG = 100
const MAX_AUTHOR = 120
const MAX_URL = 500
const MAX_COMPETITOR_NAME = 120
const MAX_NOTES = 10
const MAX_NOTE = 300
const MAX_READING_TEXT = 600
const MAX_REPRESENTATIVES = 10
const MAX_READ_REPRESENTATIVES = 3
const MAX_REPRESENTATIVE_POSTS = 5
const MAX_REPRESENTATIVE_POST_TEXT = 600
const MAX_SAMPLE_POSTS = 10
const MAX_SAMPLE_COMMENTS = 300
const MAX_AUDIENCE_ROLES = 15
const MAX_AUDIENCE_SECTORS = 10
const MAX_LABEL = 100
const MAX_BY_ROLE = 15
const MAX_ROLE = 100
const MAX_REPRESENTATIVE_NAME = 120
const MAX_REPRESENTATIVE_TITLE = 150
const MAX_ENGAGEMENT = 10
const MAX_NEWSLETTERS = 3
const MAX_NEWSLETTER_NAME = 150
const MAX_NEWSLETTER_FREQUENCY = 100
const MAX_EDITIONS = 5
const MAX_EDITION_TITLE = 200

export const urlSchema = z.string().url().max(MAX_URL)
export const dateSchema = z.string().refine((value) => !Number.isNaN(Date.parse(value)))
const countSchema = z.number().int().min(0).nullable()
const positiveCountSchema = z.number().int().min(1)

const formatSchema = z.enum([
  'text',
  'image',
  'carousel',
  'video',
  'poll',
  'article',
  'document',
  'other',
])
const senioritySchema = z.enum(['c-level', 'director', 'manager', 'specialist', 'other', 'unknown'])

const readingAnswerSchema = z.object({
  text: z.string().max(MAX_READING_TEXT),
  kind: z.enum(['fact', 'hypothesis']),
  url: urlSchema.nullable().optional(),
})

const readingSchema = z.object({
  format: readingAnswerSchema,
  topics: readingAnswerSchema,
  frequency: readingAnswerSchema,
  tone: readingAnswerSchema,
  cta: readingAnswerSchema,
  topPost: readingAnswerSchema,
})

const postSchema = z.object({
  publishedAt: dateSchema,
  format: formatSchema,
  text: z.string().max(MAX_POST_TEXT),
  textTruncated: z.boolean().default(false),
  links: z.array(z.string().max(MAX_URL)).max(MAX_POST_LINKS),
  hashtags: z.array(z.string().max(MAX_HASHTAG)).max(MAX_POST_HASHTAGS),
  reactions: countSchema,
  comments: countSchema,
  reposts: countSchema,
  author: z.string().max(MAX_AUTHOR),
  isRepost: z.boolean(),
  isPinned: z.boolean(),
  url: urlSchema,
})

const limitsSchema = z
  .object({ notes: z.array(z.string().max(MAX_NOTE)).max(MAX_NOTES) })
  .catchall(z.unknown())

const labelCountSchema = z
  .object({ label: z.string().max(MAX_LABEL), count: positiveCountSchema })
  .strict()

const representativePostSchema = z
  .object({
    publishedAt: dateSchema,
    format: formatSchema,
    text: z.string().max(MAX_REPRESENTATIVE_POST_TEXT),
    textTruncated: z.boolean().default(false),
    reactions: countSchema,
    comments: countSchema,
    reposts: countSchema,
    isRepost: z.boolean(),
    url: urlSchema,
  })
  .strict()

const representativeReadingSchema = z
  .object({
    text: z.string().max(MAX_READING_TEXT),
    kind: z.enum(['fact', 'hypothesis']),
    url: urlSchema.nullable().optional(),
  })
  .strict()

const representativeSchema = z
  .object({
    name: z.string().max(MAX_REPRESENTATIVE_NAME),
    title: z.string().max(MAX_REPRESENTATIVE_TITLE),
    seniority: senioritySchema,
    profileUrl: urlSchema.nullable(),
    engagement: z
      .array(
        z
          .object({ postUrl: urlSchema, kind: z.enum(['comment', 'reaction', 'repost']) })
          .strict(),
      )
      .max(MAX_ENGAGEMENT),
    postsStatus: z.enum(['read', 'not_visible', 'none_in_window', 'not_read']),
    posts: z.array(representativePostSchema).max(MAX_REPRESENTATIVE_POSTS),
    reading: representativeReadingSchema.nullable(),
  })
  .strict()
  .refine((representative) => representative.postsStatus === 'read' || !representative.posts.length, {
    path: ['posts'],
  })

const peopleSchema = z
  .object({
    sample: z
      .object({
        postsRead: z.number().int().min(0).max(MAX_SAMPLE_POSTS),
        commentsRead: z.number().int().min(0).max(MAX_SAMPLE_COMMENTS),
        reactionsListRead: z.boolean(),
      })
      .strict(),
    audience: z
      .object({
        basis: z.enum(['commenters', 'commenters-and-reactors']),
        roles: z.array(labelCountSchema).max(MAX_AUDIENCE_ROLES),
        sectors: z.array(labelCountSchema).max(MAX_AUDIENCE_SECTORS),
        note: z.string().max(MAX_NOTE).default(''),
      })
      .strict()
      .nullable(),
    commenters: z
      .object({
        byRole: z
          .array(
            z
              .object({
                role: z.string().max(MAX_ROLE),
                seniority: senioritySchema,
                comments: positiveCountSchema,
              })
              .strict(),
          )
          .max(MAX_BY_ROLE),
        unknownRole: z.number().int().min(0),
      })
      .strict()
      .nullable(),
    representatives: z.array(representativeSchema).max(MAX_REPRESENTATIVES),
  })
  .strict()
  .refine(
    (people) =>
      people.representatives.filter((representative) => representative.postsStatus === 'read')
        .length <= MAX_READ_REPRESENTATIVES,
    { path: ['representatives'] },
  )

const newsletterEditionSchema = z
  .object({
    title: z.string().max(MAX_EDITION_TITLE),
    publishedAt: dateSchema.nullable(),
    url: urlSchema.nullable(),
  })
  .strict()

const newsletterItemSchema = z
  .object({
    name: z.string().max(MAX_NEWSLETTER_NAME),
    url: urlSchema.nullable(),
    frequency: z.string().max(MAX_NEWSLETTER_FREQUENCY).nullable(),
    subscribers: z.number().int().min(0).nullable(),
    editions: z.array(newsletterEditionSchema).max(MAX_EDITIONS),
    reading: representativeReadingSchema.nullable(),
  })
  .strict()

const newsletterSchema = z
  .object({
    status: z.enum(['has', 'none', 'not_seen']),
    items: z.array(newsletterItemSchema).max(MAX_NEWSLETTERS).default([]),
    note: z.string().max(MAX_NOTE).nullable().default(null),
  })
  .strict()
  .refine((newsletter) => newsletter.status === 'has' || !newsletter.items.length, {
    path: ['items'],
  })

export const linkedinCompetitorParamsSchema = z.object({
  id: z.string(),
  name: z.string().min(1),
})

export const linkedinProjectParamsSchema = z.object({ id: z.string() })

export const linkedinCompetitorBodySchema = z.object({
  schema: z.string().min(1),
  collectedAt: dateSchema,
  competitor: z.string().max(MAX_COMPETITOR_NAME),
  pageUrl: urlSchema,
  followers: z.number().int().nullable(),
  status: z.enum(['complete', 'partial']),
  limits: limitsSchema,
  posts: z.array(postSchema).max(MAX_POSTS),
  reading: readingSchema,
  people: peopleSchema.optional(),
  newsletter: newsletterSchema.optional(),
})
