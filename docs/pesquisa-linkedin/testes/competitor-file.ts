import {
  type CheckResult,
  type Issue,
  type JsonRecord,
  checkArray,
  checkBoolean,
  checkDay,
  checkEnum,
  checkInteger,
  checkRecord,
  checkString,
  checkUrl,
  rejectUnknownKeys,
  toResult,
} from './check-utils'
import {
  AUDIENCE_BASES,
  COMPETITOR_STATUSES,
  ENGAGEMENT_KINDS,
  FORMATS,
  NEWSLETTER_LIMITS,
  NEWSLETTER_STATUSES,
  PEOPLE_LIMITS,
  POSTS_STATUSES,
  POST_LIMITS,
  READING_KEYS,
  READING_KINDS,
  SENIORITIES,
} from './limits'

export type CompetitorFileOptions = { now?: Date; target?: 'file' | 'app-posts' }

const DAY_IN_MILLISECONDS = 86_400_000

function checkMetric(value: unknown, field: string, issues: Issue[]): void {
  checkInteger(value, field, issues, { min: 0, nullable: true })
}

function checkReadingAnswer(
  value: unknown,
  field: string,
  issues: Issue[],
  options: { textMax: number; factNeedsUrl: boolean },
): void {
  const answer = checkRecord(value, field, issues)
  if (!answer) return
  checkString(answer.text, `${field}.text`, issues, { max: options.textMax })
  checkEnum(answer.kind, `${field}.kind`, issues, READING_KINDS)
  const hasUrl = answer.url !== undefined && answer.url !== null
  if (hasUrl) checkUrl(answer.url, `${field}.url`, issues, { max: POST_LIMITS.urlMax })
  if (options.factNeedsUrl && answer.kind === 'fact' && !hasUrl) {
    issues.push({ field: `${field}.url`, message: 'a fact needs the url that supports it' })
  }
}

function checkPostFields(post: JsonRecord, field: string, issues: Issue[]): void {
  checkDay(post.publishedAt, `${field}.publishedAt`, issues)
  checkEnum(post.format, `${field}.format`, issues, FORMATS)
  checkString(post.text, `${field}.text`, issues, { max: POST_LIMITS.textMax, allowEmpty: true })
  const links = checkArray(post.links, `${field}.links`, issues, POST_LIMITS.linksMax)
  links?.forEach((link, position) => {
    checkUrl(link, `${field}.links[${position}]`, issues, { max: POST_LIMITS.linkMax })
  })
  const hashtags = checkArray(post.hashtags, `${field}.hashtags`, issues, POST_LIMITS.hashtagsMax)
  hashtags?.forEach((hashtag, position) => {
    checkString(hashtag, `${field}.hashtags[${position}]`, issues, { max: POST_LIMITS.hashtagMax })
  })
  checkMetric(post.reactions, `${field}.reactions`, issues)
  checkMetric(post.comments, `${field}.comments`, issues)
  checkMetric(post.reposts, `${field}.reposts`, issues)
  checkString(post.author, `${field}.author`, issues, { max: POST_LIMITS.authorMax })
  checkBoolean(post.isRepost, `${field}.isRepost`, issues)
  checkBoolean(post.isPinned, `${field}.isPinned`, issues)
  checkUrl(post.url, `${field}.url`, issues, { max: POST_LIMITS.urlMax })
  if (post.textTruncated !== undefined) checkBoolean(post.textTruncated, `${field}.textTruncated`, issues)
}

function checkPosts(posts: unknown[], issues: Issue[], reference: Date, target: 'file' | 'app-posts'): void {
  const windowStart = Math.floor(reference.getTime() / DAY_IN_MILLISECONDS) * DAY_IN_MILLISECONDS
  const cutoff = windowStart - POST_LIMITS.windowDays * DAY_IN_MILLISECONDS
  let authoredCount = 0
  posts.forEach((entry, position) => {
    const field = `posts[${position}]`
    const post = checkRecord(entry, field, issues)
    if (!post) return
    checkPostFields(post, field, issues)
    const isAuthored = post.isPinned !== true && post.isRepost !== true
    if (!isAuthored) return
    authoredCount += 1
    const publishedAt = typeof post.publishedAt === 'string' ? Date.parse(`${post.publishedAt}T00:00:00Z`) : NaN
    if (!Number.isNaN(publishedAt) && publishedAt < cutoff) {
      issues.push({
        field: `${field}.publishedAt`,
        message: `authored post is older than ${POST_LIMITS.windowDays} days`,
      })
    }
  })
  if (authoredCount > POST_LIMITS.maxPosts) {
    issues.push({ field: 'posts', message: `must have at most ${POST_LIMITS.maxPosts} authored posts` })
  } else if (target === 'app-posts' && posts.length > POST_LIMITS.maxPosts) {
    issues.push({
      field: 'posts',
      message: `the app body must have at most ${POST_LIMITS.maxPosts} entries, pinned posts and reposts included`,
    })
  }
}

function checkLimits(value: unknown, issues: Issue[]): void {
  const limits = checkRecord(value, 'limits', issues)
  if (!limits) return
  checkInteger(limits.windowDays, 'limits.windowDays', issues, { min: 1 })
  checkDay(limits.windowStart, 'limits.windowStart', issues)
  checkDay(limits.windowEnd, 'limits.windowEnd', issues)
  checkInteger(limits.maxPosts, 'limits.maxPosts', issues, { min: 1, max: POST_LIMITS.maxPosts })
  checkBoolean(limits.reachedMaxPosts, 'limits.reachedMaxPosts', issues)
  checkBoolean(limits.loggedIn, 'limits.loggedIn', issues)
  const notes = checkArray(limits.notes, 'limits.notes', issues, POST_LIMITS.notesMax)
  notes?.forEach((note, position) => {
    checkString(note, `limits.notes[${position}]`, issues, { max: POST_LIMITS.noteMax })
  })
}

function checkReading(value: unknown, issues: Issue[]): void {
  const reading = checkRecord(value, 'reading', issues)
  if (!reading) return
  for (const key of READING_KEYS) {
    if (!(key in reading)) {
      issues.push({ field: `reading.${key}`, message: 'is required' })
      continue
    }
    checkReadingAnswer(reading[key], `reading.${key}`, issues, {
      textMax: POST_LIMITS.readingTextMax,
      factNeedsUrl: true,
    })
  }
  rejectUnknownKeys(reading, READING_KEYS, 'reading', issues)
}

function checkLabelCounts(value: unknown, field: string, issues: Issue[], max: number): void {
  const entries = checkArray(value, field, issues, max)
  entries?.forEach((entry, position) => {
    const label = checkRecord(entry, `${field}[${position}]`, issues)
    if (!label) return
    checkString(label.label, `${field}[${position}].label`, issues, { max: PEOPLE_LIMITS.labelMax })
    checkInteger(label.count, `${field}[${position}].count`, issues, { min: 1 })
    rejectUnknownKeys(label, ['label', 'count'], `${field}[${position}]`, issues)
  })
}

function checkSample(value: unknown, issues: Issue[]): void {
  const sample = checkRecord(value, 'people.sample', issues)
  if (!sample) return
  checkInteger(sample.postsRead, 'people.sample.postsRead', issues, { min: 0, max: PEOPLE_LIMITS.postsReadMax })
  checkInteger(sample.commentsRead, 'people.sample.commentsRead', issues, {
    min: 0,
    max: PEOPLE_LIMITS.commentsReadMax,
  })
  checkBoolean(sample.reactionsListRead, 'people.sample.reactionsListRead', issues)
  rejectUnknownKeys(sample, ['postsRead', 'commentsRead', 'reactionsListRead'], 'people.sample', issues)
}

function checkAudience(value: unknown, issues: Issue[]): void {
  if (value === null) return
  const audience = checkRecord(value, 'people.audience', issues)
  if (!audience) return
  checkEnum(audience.basis, 'people.audience.basis', issues, AUDIENCE_BASES)
  checkLabelCounts(audience.roles, 'people.audience.roles', issues, PEOPLE_LIMITS.rolesMax)
  checkLabelCounts(audience.sectors, 'people.audience.sectors', issues, PEOPLE_LIMITS.sectorsMax)
  if (audience.note !== undefined) {
    checkString(audience.note, 'people.audience.note', issues, { max: PEOPLE_LIMITS.noteMax })
  }
  rejectUnknownKeys(audience, ['basis', 'roles', 'sectors', 'note'], 'people.audience', issues)
}

function checkCommenters(value: unknown, issues: Issue[]): void {
  if (value === null) return
  const commenters = checkRecord(value, 'people.commenters', issues)
  if (!commenters) return
  const byRole = checkArray(commenters.byRole, 'people.commenters.byRole', issues, PEOPLE_LIMITS.byRoleMax)
  byRole?.forEach((entry, position) => {
    const field = `people.commenters.byRole[${position}]`
    const role = checkRecord(entry, field, issues)
    if (!role) return
    checkString(role.role, `${field}.role`, issues, { max: PEOPLE_LIMITS.roleMax })
    checkEnum(role.seniority, `${field}.seniority`, issues, SENIORITIES)
    checkInteger(role.comments, `${field}.comments`, issues, { min: 1 })
    rejectUnknownKeys(role, ['role', 'seniority', 'comments'], field, issues)
  })
  checkInteger(commenters.unknownRole, 'people.commenters.unknownRole', issues, { min: 0 })
  rejectUnknownKeys(commenters, ['byRole', 'unknownRole'], 'people.commenters', issues)
}

function checkRepresentativePost(value: unknown, field: string, issues: Issue[]): void {
  const post = checkRecord(value, field, issues)
  if (!post) return
  checkDay(post.publishedAt, `${field}.publishedAt`, issues)
  checkEnum(post.format, `${field}.format`, issues, FORMATS)
  checkString(post.text, `${field}.text`, issues, { max: PEOPLE_LIMITS.postTextMax, allowEmpty: true })
  checkBoolean(post.textTruncated, `${field}.textTruncated`, issues)
  checkMetric(post.reactions, `${field}.reactions`, issues)
  checkMetric(post.comments, `${field}.comments`, issues)
  checkMetric(post.reposts, `${field}.reposts`, issues)
  checkBoolean(post.isRepost, `${field}.isRepost`, issues)
  checkUrl(post.url, `${field}.url`, issues, { max: POST_LIMITS.urlMax })
  rejectUnknownKeys(
    post,
    ['publishedAt', 'format', 'text', 'textTruncated', 'reactions', 'comments', 'reposts', 'isRepost', 'url'],
    field,
    issues,
  )
}

function checkRepresentative(value: unknown, field: string, issues: Issue[]): boolean {
  const representative = checkRecord(value, field, issues)
  if (!representative) return false
  checkString(representative.name, `${field}.name`, issues, { max: PEOPLE_LIMITS.nameMax })
  checkString(representative.title, `${field}.title`, issues, { max: PEOPLE_LIMITS.titleMax })
  checkEnum(representative.seniority, `${field}.seniority`, issues, SENIORITIES)
  checkUrl(representative.profileUrl, `${field}.profileUrl`, issues, {
    max: PEOPLE_LIMITS.profileUrlMax,
    nullable: true,
  })
  const engagement = checkArray(representative.engagement, `${field}.engagement`, issues, PEOPLE_LIMITS.engagementMax)
  engagement?.forEach((entry, position) => {
    const engagementField = `${field}.engagement[${position}]`
    const item = checkRecord(entry, engagementField, issues)
    if (!item) return
    checkUrl(item.postUrl, `${engagementField}.postUrl`, issues, { max: PEOPLE_LIMITS.postUrlMax })
    checkEnum(item.kind, `${engagementField}.kind`, issues, ENGAGEMENT_KINDS)
    rejectUnknownKeys(item, ['postUrl', 'kind'], engagementField, issues)
  })
  checkEnum(representative.postsStatus, `${field}.postsStatus`, issues, POSTS_STATUSES)
  const posts = checkArray(representative.posts, `${field}.posts`, issues, PEOPLE_LIMITS.postsPerRepresentativeMax)
  if (posts && posts.length > 0 && representative.postsStatus !== 'read') {
    issues.push({ field: `${field}.posts`, message: 'posts are only allowed with postsStatus read' })
  }
  posts?.forEach((post, position) => checkRepresentativePost(post, `${field}.posts[${position}]`, issues))
  if (representative.reading !== null) {
    checkReadingAnswer(representative.reading, `${field}.reading`, issues, {
      textMax: PEOPLE_LIMITS.readingTextMax,
      factNeedsUrl: false,
    })
  }
  rejectUnknownKeys(
    representative,
    ['name', 'title', 'seniority', 'profileUrl', 'engagement', 'postsStatus', 'posts', 'reading'],
    field,
    issues,
  )
  return representative.postsStatus === 'read'
}

function checkPeople(value: unknown, issues: Issue[]): void {
  const people = checkRecord(value, 'people', issues)
  if (!people) return
  checkSample(people.sample, issues)
  checkAudience(people.audience, issues)
  checkCommenters(people.commenters, issues)
  const representatives = checkArray(
    people.representatives,
    'people.representatives',
    issues,
    PEOPLE_LIMITS.representativesMax,
  )
  let readCount = 0
  representatives?.forEach((entry, position) => {
    if (checkRepresentative(entry, `people.representatives[${position}]`, issues)) readCount += 1
  })
  if (readCount > PEOPLE_LIMITS.representativesReadMax) {
    issues.push({
      field: 'people.representatives',
      message: `at most ${PEOPLE_LIMITS.representativesReadMax} representatives can have postsStatus read`,
    })
  }
  rejectUnknownKeys(people, ['sample', 'audience', 'commenters', 'representatives'], 'people', issues)
}

function checkNewsletterItem(value: unknown, field: string, issues: Issue[]): void {
  const item = checkRecord(value, field, issues)
  if (!item) return
  checkString(item.name, `${field}.name`, issues, { max: NEWSLETTER_LIMITS.nameMax })
  checkUrl(item.url, `${field}.url`, issues, { max: NEWSLETTER_LIMITS.urlMax, nullable: true })
  if (item.frequency !== null) {
    checkString(item.frequency, `${field}.frequency`, issues, { max: NEWSLETTER_LIMITS.frequencyMax })
  }
  checkInteger(item.subscribers, `${field}.subscribers`, issues, { min: 0, nullable: true })
  const editions = checkArray(item.editions, `${field}.editions`, issues, NEWSLETTER_LIMITS.editionsMax)
  editions?.forEach((entry, position) => {
    const editionField = `${field}.editions[${position}]`
    const edition = checkRecord(entry, editionField, issues)
    if (!edition) return
    checkString(edition.title, `${editionField}.title`, issues, { max: NEWSLETTER_LIMITS.titleMax })
    checkDay(edition.publishedAt, `${editionField}.publishedAt`, issues, { nullable: true })
    checkUrl(edition.url, `${editionField}.url`, issues, { max: NEWSLETTER_LIMITS.urlMax, nullable: true })
    rejectUnknownKeys(edition, ['title', 'publishedAt', 'url'], editionField, issues)
  })
  if (item.reading !== null) {
    checkReadingAnswer(item.reading, `${field}.reading`, issues, {
      textMax: NEWSLETTER_LIMITS.readingTextMax,
      factNeedsUrl: true,
    })
  }
  rejectUnknownKeys(item, ['name', 'url', 'frequency', 'subscribers', 'editions', 'reading'], field, issues)
}

function checkNewsletter(value: unknown, issues: Issue[]): void {
  const newsletter = checkRecord(value, 'newsletter', issues)
  if (!newsletter) return
  checkEnum(newsletter.status, 'newsletter.status', issues, NEWSLETTER_STATUSES)
  if (newsletter.items !== undefined) {
    const items = checkArray(newsletter.items, 'newsletter.items', issues, NEWSLETTER_LIMITS.itemsMax)
    if (items && items.length > 0 && newsletter.status !== 'has') {
      issues.push({ field: 'newsletter.items', message: 'items are only allowed with status has' })
    }
    items?.forEach((item, position) => checkNewsletterItem(item, `newsletter.items[${position}]`, issues))
  }
  if (newsletter.status === 'has' && !Array.isArray(newsletter.items)) {
    issues.push({ field: 'newsletter.items', message: 'is required with status has' })
  }
  if (newsletter.note !== undefined) {
    checkString(newsletter.note, 'newsletter.note', issues, { max: NEWSLETTER_LIMITS.noteMax })
  }
  rejectUnknownKeys(newsletter, ['status', 'items', 'note'], 'newsletter', issues)
}

function resolveReference(input: JsonRecord, options: CompetitorFileOptions): Date {
  if (options.now) return options.now
  const collectedAt = typeof input.collectedAt === 'string' ? Date.parse(input.collectedAt) : NaN
  return Number.isNaN(collectedAt) ? new Date() : new Date(collectedAt)
}

export function checkCompetitorFile(input: unknown, options: CompetitorFileOptions = {}): CheckResult {
  const issues: Issue[] = []
  const file = checkRecord(input, '$', issues)
  if (!file) return toResult(issues)
  checkString(file.schema, 'schema', issues, { max: 100 })
  const collectedAt = typeof file.collectedAt === 'string' ? Date.parse(file.collectedAt) : NaN
  if (Number.isNaN(collectedAt)) issues.push({ field: 'collectedAt', message: 'must be a date and time' })
  checkString(file.competitor, 'competitor', issues, { max: POST_LIMITS.competitorMax })
  checkUrl(file.pageUrl, 'pageUrl', issues, { max: POST_LIMITS.urlMax })
  checkInteger(file.followers, 'followers', issues, { min: 0, nullable: true })
  checkEnum(file.status, 'status', issues, COMPETITOR_STATUSES)
  checkLimits(file.limits, issues)
  const posts = checkArray(file.posts, 'posts', issues, Number.MAX_SAFE_INTEGER)
  if (posts) checkPosts(posts, issues, resolveReference(file, options), options.target ?? 'file')
  checkReading(file.reading, issues)
  if (file.people !== undefined) checkPeople(file.people, issues)
  if (file.newsletter !== undefined) checkNewsletter(file.newsletter, issues)
  return toResult(issues)
}
