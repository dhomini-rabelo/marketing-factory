export const FORMATS = [
  'text',
  'image',
  'carousel',
  'video',
  'poll',
  'article',
  'document',
  'other',
] as const

export const SENIORITIES = ['c-level', 'director', 'manager', 'specialist', 'other', 'unknown'] as const

export const COMPETITOR_STATUSES = ['complete', 'partial'] as const

export const READING_KINDS = ['fact', 'hypothesis'] as const

export const READING_KEYS = ['format', 'topics', 'frequency', 'tone', 'cta', 'topPost'] as const

export const AUDIENCE_BASES = ['commenters', 'commenters-and-reactors'] as const

export const ENGAGEMENT_KINDS = ['comment', 'reaction', 'repost'] as const

export const POSTS_STATUSES = ['read', 'not_visible', 'none_in_window', 'not_read'] as const

export const NEWSLETTER_STATUSES = ['has', 'none', 'not_seen'] as const

export const POST_LIMITS = {
  maxPosts: 50,
  windowDays: 90,
  textMax: 1500,
  linksMax: 10,
  linkMax: 500,
  hashtagsMax: 15,
  hashtagMax: 100,
  authorMax: 120,
  urlMax: 500,
  competitorMax: 120,
  notesMax: 10,
  noteMax: 300,
  readingTextMax: 600,
} as const

export const PEOPLE_LIMITS = {
  postsReadMax: 10,
  commentsReadMax: 300,
  rolesMax: 15,
  sectorsMax: 10,
  labelMax: 100,
  noteMax: 300,
  byRoleMax: 15,
  roleMax: 100,
  representativesMax: 10,
  representativesReadMax: 3,
  nameMax: 120,
  titleMax: 150,
  profileUrlMax: 500,
  engagementMax: 10,
  postUrlMax: 500,
  postsPerRepresentativeMax: 5,
  postTextMax: 600,
  readingTextMax: 600,
} as const

export const NEWSLETTER_LIMITS = {
  itemsMax: 3,
  nameMax: 150,
  urlMax: 500,
  frequencyMax: 100,
  editionsMax: 5,
  titleMax: 200,
  readingTextMax: 600,
  noteMax: 300,
} as const

export const SYNTHESIS_LIMITS = {
  findingsMax: 30,
  statementMax: 300,
  excerptMax: 500,
  toolMax: 100,
  competitorMax: 120,
  rationaleMax: 1000,
  bestContentTypeMax: 200,
  bestContentEvidenceMax: 500,
  scoreMin: 0,
  scoreMax: 10,
  tool: 'grok-bot',
} as const

export const BODY_MAX_BYTES = 1_048_576
