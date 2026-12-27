import { FieldIssue } from '@domain/projects'
import { CompetitorAnalysisErrorCode } from '@domain/competitor-analysis/application/errors/competitor-analysis-error-code'
import type { XInput } from '@domain/competitor-analysis/application/types/x-input'
import { normalizeXHandle } from '@domain/competitor-analysis/application/utils/x-handles'
import { getXPostNumber } from '@domain/competitor-analysis/application/utils/x-url'
import {
  checkItemsLimit,
  checkMaxLength,
  checkOption,
  checkOptionalText,
  checkRequiredWhen,
  checkTextField,
} from '@domain/competitor-analysis/application/validation/field-issues'
import {
  X_MAX_LENGTH,
  checkXDate,
  checkXDateOrder,
  checkXForbidden,
  checkXLink,
  checkXNumber,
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
  XAffiliationEvidenceType,
  XCompetitorDocument,
  XOpening,
  XPersonPostAbout,
  XPersonPostSource,
  XPostFormat,
  XRepresentativeSource,
  XRoleType,
} from '@domain/competitor-analysis/enterprise/entities/x-competitor-data'

const MAX_REPRESENTATIVES = 10
const MAX_REPRESENTATIVE_POSTS = 16
const MAX_OPENED_POSTS_PER_PERSON = 2
const MAX_OPENED_PEOPLE_POSTS = 8
const MAX_ORIGINALS_READ = 10
const MAX_PERSON_TEXT_LENGTH = 400
const MAX_WHY_IT_WORKED_LENGTH = 300
const MAX_POSTS_BY_SOURCE = {
  [XPersonPostSource.RECENT]: 10,
  [XPersonPostSource.SEARCH]: 6,
}
const MAX_PEOPLE_QUERIES = 4

type Document = XInput<XCompetitorDocument>
type Representative = Document['representatives'][number]
type PersonPost = Representative['posts'][number]

export function checkXRepresentatives(data: Document): (FieldIssue | null)[] {
  const themes = new Set(data.themes.map((theme) => normalizeCompetitorName(theme.name)))

  return [
    checkItemsLimit({
      field: 'representatives',
      count: data.representatives.length,
      maxItems: MAX_REPRESENTATIVES,
    }),
    ...checkXUnique({
      keys: data.representatives.map((item) => normalizeXHandle(item.handle)),
      toField: (index) => `representatives[${index}].handle`,
      code: CompetitorAnalysisErrorCode.DUPLICATED_NAME,
    }),
    ...data.representatives.flatMap((representative, index) => {
      const field = `representatives[${index}]`

      return [
        ...checkPerson(field, representative),
        ...checkPersonReading(field, representative),
        ...checkPersonPosts(field, representative.posts, themes),
      ]
    }),
    checkItemsLimit({
      field: 'representatives',
      count: data.representatives.flatMap((item) => item.posts.filter((post) => post.opened))
        .length,
      maxItems: MAX_OPENED_PEOPLE_POSTS,
    }),
    ...checkXTextList({
      field: 'representativeSearch.queries',
      values: data.representativeSearch.queries,
      maxItems: MAX_PEOPLE_QUERIES,
    }),
    checkXNumber({
      field: 'representativeSearch.profilesOpened',
      value: data.representativeSearch.profilesOpened,
    }),
  ]
}

function checkPerson(field: string, person: Representative): (FieldIssue | null)[] {
  return [
    checkTextField({
      field: `${field}.handle`,
      value: person.handle,
      maxLength: X_MAX_LENGTH.NAME,
    }),
    checkTextField({ field: `${field}.name`, value: person.name, maxLength: X_MAX_LENGTH.NAME }),
    checkXLink({ field: `${field}.url`, value: person.url }),
    checkOptionalText({ field: `${field}.role`, value: person.role, maxLength: X_MAX_LENGTH.NAME }),
    checkXNumber({ field: `${field}.followers`, value: person.followers }),
    checkOptionalText({
      field: `${field}.mainTopic`,
      value: person.mainTopic,
      maxLength: X_MAX_LENGTH.NAME,
    }),
    checkOption({
      field: `${field}.evidenceType`,
      value: person.evidenceType,
      options: Object.values(XAffiliationEvidenceType),
    }),
    checkTextField({
      field: `${field}.evidence`,
      value: person.evidence,
      maxLength: X_MAX_LENGTH.EVIDENCE,
    }),
    checkRequiredWhen({
      field: `${field}.evidenceUrl`,
      value: person.evidenceUrl,
      isRequired: person.evidenceType === XAffiliationEvidenceType.COMPANY_POST,
    }),
    checkXOptionalLink({ field: `${field}.evidenceUrl`, value: person.evidenceUrl }),
    checkOption({
      field: `${field}.foundVia`,
      value: person.foundVia,
      options: Object.values(XRepresentativeSource),
    }),
    checkXOptionalOption({
      field: `${field}.roleType`,
      value: person.roleType,
      options: Object.values(XRoleType),
    }),
  ]
}

function checkPersonReading(field: string, person: Representative): (FieldIssue | null)[] {
  const { reading, posts } = person

  if (!reading) {
    return []
  }

  const recentPosts = posts.filter((post) => post.source === XPersonPostSource.RECENT).length

  return [
    checkXDate({ field: `${field}.reading.start`, value: reading.start }),
    checkXDate({ field: `${field}.reading.end`, value: reading.end }),
    checkXDateOrder({ field: `${field}.reading.end`, start: reading.start, end: reading.end }),
    checkXNumber({
      field: `${field}.reading.originalsRead`,
      value: reading.originalsRead,
      max: MAX_ORIGINALS_READ,
    }),
    checkXForbidden({
      field: `${field}.reading.originalsRead`,
      isForbidden: reading.originalsRead !== recentPosts,
      options: [String(recentPosts)],
    }),
  ]
}

function checkPersonPosts(
  field: string,
  posts: PersonPost[],
  themes: Set<string>,
): (FieldIssue | null)[] {
  return [
    ...checkPersonPostLimits(`${field}.posts`, posts),
    ...checkXUnique({
      keys: posts.map((post) => getXPostNumber(post.url)),
      toField: (index) => `${field}.posts[${index}].url`,
      code: CompetitorAnalysisErrorCode.DUPLICATED_POST,
    }),
    ...posts.flatMap((post, index) => {
      const postField = `${field}.posts[${index}]`

      return [
        ...checkPersonPostContent(postField, post),
        ...checkPersonPostReading(postField, post, themes),
        ...(post.opened ? [] : checkClosedPersonPost(postField, post)),
        ...(post.about === XPersonPostAbout.OTHER ? checkPersonalPost(postField, post) : []),
      ]
    }),
  ]
}

function checkPersonPostLimits(field: string, posts: PersonPost[]): (FieldIssue | null)[] {
  return [
    checkItemsLimit({ field, count: posts.length, maxItems: MAX_REPRESENTATIVE_POSTS }),
    ...Object.entries(MAX_POSTS_BY_SOURCE).map(([source, maxItems]) =>
      checkItemsLimit({
        field,
        count: posts.filter((post) => post.source === source).length,
        maxItems,
      }),
    ),
    checkItemsLimit({
      field,
      count: posts.filter((post) => post.opened).length,
      maxItems: MAX_OPENED_POSTS_PER_PERSON,
    }),
  ]
}

function checkPersonPostContent(field: string, post: PersonPost): (FieldIssue | null)[] {
  return [
    checkXPostUrl({
      field: `${field}.url`,
      value: post.url,
      maxLength: X_MAX_LENGTH.SHORT_LINK,
    }),
    checkXDate({ field: `${field}.publishedAt`, value: post.publishedAt }),
    checkMaxLength({
      field: `${field}.text`,
      value: post.text,
      maxLength: MAX_PERSON_TEXT_LENGTH,
    }),
    checkOptionalText({
      field: `${field}.textPt`,
      value: post.textPt,
      maxLength: MAX_PERSON_TEXT_LENGTH,
    }),
    checkOption({
      field: `${field}.format`,
      value: post.format,
      options: Object.values(XPostFormat),
    }),
    ...checkXMetrics({ field: `${field}.metrics`, metrics: post.metrics }),
    checkXNumber({ field: `${field}.repliesRead`, value: post.repliesRead }),
    ...(post.video ? checkXVideo({ field: `${field}.video`, video: post.video }) : []),
  ]
}

function checkPersonPostReading(
  field: string,
  post: PersonPost,
  themes: Set<string>,
): (FieldIssue | null)[] {
  return [
    checkXOptionalOption({
      field: `${field}.source`,
      value: post.source,
      options: Object.values(XPersonPostSource),
    }),
    checkXOptionalOption({
      field: `${field}.about`,
      value: post.about,
      options: Object.values(XPersonPostAbout),
    }),
    post.theme === null
      ? null
      : checkXReference({
          field: `${field}.theme`,
          isKnown: themes.has(normalizeCompetitorName(post.theme)),
        }),
    checkXOptionalOption({
      field: `${field}.opening`,
      value: post.opening,
      options: Object.values(XOpening),
    }),
    checkOptionalText({
      field: `${field}.language`,
      value: post.language,
      maxLength: X_MAX_LENGTH.NAME,
    }),
    checkOptionalText({
      field: `${field}.whyItWorked`,
      value: post.whyItWorked,
      maxLength: MAX_WHY_IT_WORKED_LENGTH,
    }),
  ]
}

function checkClosedPersonPost(field: string, post: PersonPost): (FieldIssue | null)[] {
  return [
    checkXForbidden({
      field: `${field}.video`,
      isForbidden: post.video !== null,
      options: ['null'],
    }),
    checkXForbidden({
      field: `${field}.repliesRead`,
      isForbidden: Boolean(post.repliesRead),
      options: ['0'],
    }),
  ]
}

function checkPersonalPost(field: string, post: PersonPost): (FieldIssue | null)[] {
  const contentFields = {
    textPt: post.textPt,
    theme: post.theme,
    opening: post.opening,
    video: post.video,
    whyItWorked: post.whyItWorked,
  }

  return [
    checkXForbidden({ field: `${field}.text`, isForbidden: post.text !== '', options: [''] }),
    ...Object.entries(contentFields).map(([key, value]) =>
      checkXForbidden({ field: `${field}.${key}`, isForbidden: value !== null, options: ['null'] }),
    ),
  ]
}
