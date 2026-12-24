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
  checkXLink,
  checkXNumber,
  checkXOptionalLink,
  checkXPostUrl,
  checkXTextList,
  checkXUnique,
} from '@domain/competitor-analysis/application/validation/x-fields'
import { checkXMetrics } from '@domain/competitor-analysis/application/validation/x-metrics'
import {
  XAffiliationEvidenceType,
  XCompetitorDocument,
  XPostFormat,
  XRepresentativeSource,
} from '@domain/competitor-analysis/enterprise/entities/x-competitor-data'

const MAX_REPRESENTATIVES = 10
const MAX_REPRESENTATIVE_POSTS = 3
const MAX_PEOPLE_QUERIES = 4

type Document = XInput<XCompetitorDocument>
type Representative = Document['representatives'][number]

export function checkXRepresentatives(data: Document): (FieldIssue | null)[] {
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
        ...checkPersonPosts(field, representative.posts),
      ]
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
  ]
}

function checkPersonPosts(field: string, posts: Representative['posts']): (FieldIssue | null)[] {
  return [
    checkItemsLimit({
      field: `${field}.posts`,
      count: posts.length,
      maxItems: MAX_REPRESENTATIVE_POSTS,
    }),
    ...checkXUnique({
      keys: posts.map((post) => getXPostNumber(post.url)),
      toField: (index) => `${field}.posts[${index}].url`,
      code: CompetitorAnalysisErrorCode.DUPLICATED_POST,
    }),
    ...posts.flatMap((post, index) => {
      const postField = `${field}.posts[${index}]`

      return [
        checkXPostUrl({ field: `${postField}.url`, value: post.url }),
        checkXDate({ field: `${postField}.publishedAt`, value: post.publishedAt }),
        checkMaxLength({
          field: `${postField}.text`,
          value: post.text,
          maxLength: X_MAX_LENGTH.LONG_TEXT,
        }),
        checkOption({
          field: `${postField}.format`,
          value: post.format,
          options: Object.values(XPostFormat),
        }),
        ...checkXMetrics({ field: `${postField}.metrics`, metrics: post.metrics }),
      ]
    }),
  ]
}
