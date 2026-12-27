import { FieldIssue } from '@domain/projects'
import { CompetitorAnalysisErrorCode } from '@domain/competitor-analysis/application/errors/competitor-analysis-error-code'
import type { XInput } from '@domain/competitor-analysis/application/types/x-input'
import { getXPostNumber } from '@domain/competitor-analysis/application/utils/x-url'
import {
  checkItemsLimit,
  checkMaxLength,
  checkOption,
  checkOptionalText,
  checkTextField,
} from '@domain/competitor-analysis/application/validation/field-issues'
import {
  X_MAX_LENGTH,
  checkXDate,
  checkXDateWindow,
  checkXForbidden,
  checkXLabel,
  checkXNumber,
  checkXOptionalDate,
  checkXOptionalLink,
  checkXOptionalOption,
  checkXPostUrl,
  checkXReference,
  checkXTextList,
  checkXUnique,
} from '@domain/competitor-analysis/application/validation/x-fields'
import { checkXMetrics } from '@domain/competitor-analysis/application/validation/x-metrics'
import { checkXVideo } from '@domain/competitor-analysis/application/validation/x-video'
import { normalizeCompetitorName } from '@domain/competitor-analysis/enterprise/entities/competitor'
import {
  XCompetitorDocument,
  XCtaType,
  XLinkDestination,
  XLinkPlacement,
  XOpening,
  XPostFormat,
  XPostSource,
} from '@domain/competitor-analysis/enterprise/entities/x-competitor-data'

const MAX_THEMES = 8
const MAX_POSTS = 70
const MAX_OPENED_POSTS = 18
const MAX_LINKS = 3
const MAX_MENTIONED_COMPETITORS = 10
const MIN_THREAD_LENGTH = 2
const MAX_REPLY_TO_TEXT_LENGTH = 280
const MAX_POSTS_BY_SOURCE = {
  [XPostSource.RECENT]: 30,
  [XPostSource.SEARCH]: 24,
  [XPostSource.PINNED]: 1,
  [XPostSource.REPLY]: 15,
}

type Document = XInput<XCompetitorDocument>
type Post = Document['posts'][number]

export function checkXThemes(themes: Document['themes']): (FieldIssue | null)[] {
  return [
    checkItemsLimit({ field: 'themes', count: themes.length, maxItems: MAX_THEMES }),
    ...checkXUnique({
      keys: themes.map((theme) => normalizeCompetitorName(theme.name)),
      toField: (index) => `themes[${index}].name`,
      code: CompetitorAnalysisErrorCode.DUPLICATED_NAME,
    }),
    ...themes.flatMap((theme, index) => [
      checkXLabel({ field: `themes[${index}].name`, value: theme.name }),
      checkTextField({
        field: `themes[${index}].description`,
        value: theme.description,
        maxLength: X_MAX_LENGTH.EVIDENCE,
      }),
    ]),
  ]
}

export function checkXPosts(data: Document): (FieldIssue | null)[] {
  const themes = new Set(data.themes.map((theme) => normalizeCompetitorName(theme.name)))

  return [
    ...checkPostLimits(data.posts),
    ...checkXUnique({
      keys: data.posts.map((post) => getXPostNumber(post.url)),
      toField: (index) => `posts[${index}].url`,
      code: CompetitorAnalysisErrorCode.DUPLICATED_POST,
    }),
    ...data.posts.flatMap((post, index) => {
      const field = `posts[${index}]`

      return [
        ...checkPostContent(field, post),
        ...checkPostReading(field, post, themes),
        ...checkPostLinks(field, post),
        ...checkPostReply(field, post),
        checkPostWindow(field, post, data),
        ...(post.opened ? [] : checkClosedPost(field, post)),
      ]
    }),
  ]
}

function checkPostLimits(posts: Post[]): (FieldIssue | null)[] {
  return [
    checkItemsLimit({ field: 'posts', count: posts.length, maxItems: MAX_POSTS }),
    ...Object.entries(MAX_POSTS_BY_SOURCE).map(([source, maxItems]) =>
      checkItemsLimit({
        field: 'posts',
        count: posts.filter((post) => post.source === source).length,
        maxItems,
      }),
    ),
    checkItemsLimit({
      field: 'posts',
      count: posts.filter((post) => post.opened).length,
      maxItems: MAX_OPENED_POSTS,
    }),
  ]
}

function checkPostContent(field: string, post: Post): (FieldIssue | null)[] {
  const textMaxLength = post.opened
    ? X_MAX_LENGTH.OPENED_POST_TEXT
    : X_MAX_LENGTH.CLOSED_POST_TEXT

  return [
    checkXPostUrl({ field: `${field}.url`, value: post.url }),
    checkXDate({ field: `${field}.publishedAt`, value: post.publishedAt }),
    checkOption({
      field: `${field}.source`,
      value: post.source,
      options: Object.values(XPostSource),
    }),
    checkMaxLength({ field: `${field}.text`, value: post.text, maxLength: textMaxLength }),
    checkOptionalText({
      field: `${field}.textPt`,
      value: post.textPt,
      maxLength: X_MAX_LENGTH.OPENED_POST_TEXT,
    }),
    checkOptionalText({
      field: `${field}.language`,
      value: post.language,
      maxLength: X_MAX_LENGTH.NAME,
    }),
    checkOption({
      field: `${field}.format`,
      value: post.format,
      options: Object.values(XPostFormat),
    }),
    checkXNumber({
      field: `${field}.threadLength`,
      value: post.threadLength,
      min: MIN_THREAD_LENGTH,
    }),
    checkXNumber({ field: `${field}.videoDurationSeconds`, value: post.videoDurationSeconds }),
    ...checkXMetrics({ field: `${field}.metrics`, metrics: post.metrics }),
    checkXNumber({ field: `${field}.repliesRead`, value: post.repliesRead }),
    ...(post.video ? checkXVideo({ field: `${field}.video`, video: post.video }) : []),
  ]
}

function checkPostReading(
  field: string,
  post: Post,
  themes: Set<string>,
): (FieldIssue | null)[] {
  return [
    post.theme === null
      ? null
      : checkXReference({
          field: `${field}.theme`,
          isKnown: themes.has(normalizeCompetitorName(post.theme)),
        }),
    checkOption({
      field: `${field}.opening`,
      value: post.opening,
      options: Object.values(XOpening),
    }),
    checkOption({
      field: `${field}.ctaType`,
      value: post.ctaType,
      options: Object.values(XCtaType),
    }),
    checkOptionalText({
      field: `${field}.cta`,
      value: post.cta,
      maxLength: X_MAX_LENGTH.SHORT_TEXT,
    }),
    ...checkXTextList({
      field: `${field}.mentionedCompetitors`,
      values: post.mentionedCompetitors,
      maxItems: MAX_MENTIONED_COMPETITORS,
    }),
    checkOptionalText({
      field: `${field}.imageText`,
      value: post.imageText,
      maxLength: X_MAX_LENGTH.LONG_TEXT,
    }),
    checkOptionalText({
      field: `${field}.structure`,
      value: post.structure,
      maxLength: X_MAX_LENGTH.EVIDENCE,
    }),
    checkOptionalText({
      field: `${field}.promise`,
      value: post.promise,
      maxLength: X_MAX_LENGTH.EVIDENCE,
    }),
    checkOptionalText({
      field: `${field}.whyItWorked`,
      value: post.whyItWorked,
      maxLength: X_MAX_LENGTH.INTERPRETATION,
    }),
  ]
}

function checkPostLinks(field: string, post: Post): (FieldIssue | null)[] {
  return [
    checkItemsLimit({ field: `${field}.links`, count: post.links.length, maxItems: MAX_LINKS }),
    ...post.links.flatMap((link, index) => {
      const linkField = `${field}.links[${index}]`

      return [
        checkXOptionalLink({ field: `${linkField}.url`, value: link.url }),
        checkXOptionalOption({
          field: `${linkField}.destination`,
          value: link.destination,
          options: Object.values(XLinkDestination),
        }),
        checkOption({
          field: `${linkField}.placement`,
          value: link.placement,
          options: Object.values(XLinkPlacement),
        }),
        checkOptionalText({
          field: `${linkField}.offer`,
          value: link.offer,
          maxLength: X_MAX_LENGTH.SHORT_TEXT,
        }),
        checkXForbidden({
          field: `${linkField}.placement`,
          isForbidden: !post.opened && link.placement === XLinkPlacement.FIRST_REPLY,
          options: [XLinkPlacement.POST],
        }),
      ]
    }),
  ]
}

function checkPostReply(field: string, post: Post): (FieldIssue | null)[] {
  const { replyTo } = post
  const isReplyIssue = checkXForbidden({
    field: `${field}.isReply`,
    isForbidden: post.source === XPostSource.REPLY && post.isReply !== true,
    options: ['true'],
  })

  if (!replyTo) {
    return [isReplyIssue]
  }

  return [
    isReplyIssue,
    checkXForbidden({
      field: `${field}.replyTo`,
      isForbidden: post.isReply === false,
      options: ['null'],
    }),
    checkXPostUrl({
      field: `${field}.replyTo.url`,
      value: replyTo.url,
      maxLength: X_MAX_LENGTH.SHORT_LINK,
    }),
    checkOptionalText({
      field: `${field}.replyTo.text`,
      value: replyTo.text,
      maxLength: MAX_REPLY_TO_TEXT_LENGTH,
    }),
    checkOptionalText({
      field: `${field}.replyTo.textPt`,
      value: replyTo.textPt,
      maxLength: MAX_REPLY_TO_TEXT_LENGTH,
    }),
    checkXOptionalDate({ field: `${field}.replyTo.publishedAt`, value: replyTo.publishedAt }),
  ]
}

function checkPostWindow(field: string, post: Post, data: Document): FieldIssue | null {
  const windows: Record<string, { start: string | null; end: string | null }> = {
    [XPostSource.RECENT]: data.recent,
    [XPostSource.SEARCH]: data.period,
  }
  const window = windows[post.source]

  if (!window) {
    return null
  }

  return checkXDateWindow({
    field: `${field}.publishedAt`,
    value: post.publishedAt,
    start: window.start,
    end: window.end,
  })
}

function checkClosedPost(field: string, post: Post): (FieldIssue | null)[] {
  const openedOnlyFields = {
    textPt: post.textPt,
    imageText: post.imageText,
    structure: post.structure,
    promise: post.promise,
    whyItWorked: post.whyItWorked,
    video: post.video,
  }

  return [
    ...Object.entries(openedOnlyFields).map(([key, value]) =>
      checkXForbidden({ field: `${field}.${key}`, isForbidden: value !== null, options: ['null'] }),
    ),
    checkXForbidden({
      field: `${field}.repliesRead`,
      isForbidden: post.repliesRead !== 0,
      options: ['0'],
    }),
  ]
}
