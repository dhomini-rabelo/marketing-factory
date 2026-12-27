import { FieldErrorCode, FieldIssue } from '@domain/projects'
import type { XInput } from '@domain/competitor-analysis/application/types/x-input'
import {
  checkItemsLimit,
  checkOption,
  checkOptionalText,
  checkRequiredWhen,
} from '@domain/competitor-analysis/application/validation/field-issues'
import {
  X_MAX_LENGTH,
  checkXDate,
  checkXDateOrder,
  checkXForbidden,
  checkXMinItems,
  checkXMonth,
  checkXNumber,
  checkXOptionalDate,
  checkXOptionalLink,
  checkXOptionalOption,
  checkXPresent,
} from '@domain/competitor-analysis/application/validation/x-fields'
import {
  XCollectionStatus,
  XCompetitorDocument,
  XCoverageStatus,
  XHandleSource,
  XProfileStatus,
  XSearchCheckStatus,
  XSearchMethod,
  XStage,
  XStageStatus,
  XVerification,
} from '@domain/competitor-analysis/enterprise/entities/x-competitor-data'

const COVERAGE_QUARTERS = 4
const MAX_SEARCH_CHECK_POSTS = 3
const STAGES_WITHOUT_ACCOUNT = [XStage.MENTIONS, XStage.REPUTATION]
const UNFINISHED_QUARTERS: string[] = [XCoverageStatus.INTERRUPTED, XCoverageStatus.NOT_STARTED]
const SEARCHED_QUARTERS: string[] = [XCoverageStatus.DONE, XCoverageStatus.CONFIRMED_EMPTY]

type Document = XInput<XCompetitorDocument>

export function checkXProfile(profile: Document['profile']): (FieldIssue | null)[] {
  const isRequired = profile.status !== XProfileStatus.NOT_FOUND

  return [
    checkOption({
      field: 'profile.status',
      value: profile.status,
      options: Object.values(XProfileStatus),
    }),
    checkRequiredWhen({ field: 'profile.handle', value: profile.handle, isRequired }),
    checkOptionalText({
      field: 'profile.handle',
      value: profile.handle,
      maxLength: X_MAX_LENGTH.NAME,
    }),
    checkRequiredWhen({ field: 'profile.url', value: profile.url, isRequired }),
    checkXOptionalLink({ field: 'profile.url', value: profile.url }),
    checkRequiredWhen({ field: 'profile.handleSource', value: profile.handleSource, isRequired }),
    checkXOptionalOption({
      field: 'profile.handleSource',
      value: profile.handleSource,
      options: Object.values(XHandleSource),
    }),
    checkOptionalText({
      field: 'profile.handleEvidence',
      value: profile.handleEvidence,
      maxLength: X_MAX_LENGTH.EVIDENCE,
    }),
    checkOptionalText({
      field: 'profile.displayName',
      value: profile.displayName,
      maxLength: X_MAX_LENGTH.NAME,
    }),
    checkOptionalText({
      field: 'profile.bio',
      value: profile.bio,
      maxLength: X_MAX_LENGTH.LONG_TEXT,
    }),
    checkOptionalText({
      field: 'profile.website',
      value: profile.website,
      maxLength: X_MAX_LENGTH.LINK,
    }),
    checkXMonth({ field: 'profile.joinedAt', value: profile.joinedAt }),
    checkXNumber({ field: 'profile.followers', value: profile.followers }),
    checkXNumber({ field: 'profile.following', value: profile.following }),
    checkXNumber({ field: 'profile.totalPosts', value: profile.totalPosts }),
    checkOption({
      field: 'profile.verification',
      value: profile.verification,
      options: Object.values(XVerification),
    }),
  ]
}

export function checkXStages(data: Document): (FieldIssue | null)[] {
  const requiredStages =
    data.profile.status === XProfileStatus.FOUND
      ? Object.values(XStage)
      : STAGES_WITHOUT_ACCOUNT
  const hasPendingStage = requiredStages.some((stage) => data.stages[stage] !== XStageStatus.DONE)
  const hasUnfinishedQuarter = data.coverage.some((quarter) =>
    UNFINISHED_QUARTERS.includes(quarter.status),
  )
  const hasPostsWithoutAccount =
    data.profile.status === XProfileStatus.NOT_FOUND && data.posts.length > 0

  return [
    checkOption({
      field: 'status',
      value: data.status,
      options: Object.values(XCollectionStatus),
    }),
    checkXForbidden({
      field: 'status',
      isForbidden:
        data.status === XCollectionStatus.COMPLETE && (hasPendingStage || hasPostsWithoutAccount),
      options: [XCollectionStatus.PARTIAL],
    }),
    ...Object.values(XStage).map((stage) =>
      checkOption({
        field: `stages.${stage}`,
        value: data.stages[stage],
        options: Object.values(XStageStatus),
      }),
    ),
    checkXForbidden({
      field: 'stages.best',
      isForbidden: data.stages.best === XStageStatus.DONE && hasUnfinishedQuarter,
      options: [XStageStatus.INTERRUPTED, XStageStatus.NOT_STARTED],
    }),
    ...checkReputationReading(data),
    ...checkPeopleReading(data),
  ]
}

function checkPeopleReading(data: Document): (FieldIssue | null)[] {
  if (data.stages.people !== XStageStatus.DONE) {
    return []
  }

  return data.representatives.flatMap((representative, index) => {
    const field = `representatives[${index}]`

    return [
      checkXPresent({ field: `${field}.reading`, value: representative.reading }),
      ...representative.posts.flatMap((post, postIndex) => [
        checkXPresent({ field: `${field}.posts[${postIndex}].source`, value: post.source }),
        checkXPresent({ field: `${field}.posts[${postIndex}].about`, value: post.about }),
      ]),
    ]
  })
}

function checkReputationReading(data: Document): (FieldIssue | null)[] {
  if (data.stages.reputation !== XStageStatus.DONE) {
    return []
  }

  const needsBrandReplies = data.profile.status === XProfileStatus.FOUND

  return [
    ...data.mentions.flatMap((mention, index) => [
      checkXPresent({ field: `mentions[${index}].speaker`, value: mention.speaker }),
      checkXPresent({ field: `mentions[${index}].brandResponse`, value: mention.brandResponse }),
    ]),
    ...data.posts.map((post, index) =>
      checkXPresent({ field: `posts[${index}].isReply`, value: post.isReply }),
    ),
    needsBrandReplies
      ? checkXPresent({ field: 'brandReplySearch', value: data.brandReplySearch })
      : null,
  ]
}

export function checkXReadings(data: Document): (FieldIssue | null)[] {
  const { period, recent, searchCheck } = data
  const isRequired = data.stages.recent !== XStageStatus.NOT_STARTED

  return [
    checkXDate({ field: 'period.start', value: period.start }),
    checkXDate({ field: 'period.end', value: period.end }),
    checkXDateOrder({ field: 'period.end', start: period.start, end: period.end }),
    checkRequiredWhen({ field: 'recent.start', value: recent.start, isRequired }),
    checkXOptionalDate({ field: 'recent.start', value: recent.start }),
    checkRequiredWhen({ field: 'recent.end', value: recent.end, isRequired }),
    checkXOptionalDate({ field: 'recent.end', value: recent.end }),
    checkXDateOrder({ field: 'recent.end', start: recent.start, end: recent.end }),
    checkXOptionalDate({ field: 'recent.oldestPostRead', value: recent.oldestPostRead }),
    checkXDateOrder({
      field: 'recent.oldestPostRead',
      start: recent.start,
      end: recent.oldestPostRead,
    }),
    checkOption({
      field: 'searchCheck.status',
      value: searchCheck.status,
      options: Object.values(XSearchCheckStatus),
    }),
    checkXNumber({
      field: 'searchCheck.expected',
      value: searchCheck.expected,
      max: MAX_SEARCH_CHECK_POSTS,
    }),
    checkXNumber({
      field: 'searchCheck.found',
      value: searchCheck.found,
      max: Math.min(searchCheck.expected, MAX_SEARCH_CHECK_POSTS),
    }),
  ]
}

export function checkXCoverage(data: Document): (FieldIssue | null)[] {
  const count = data.coverage.length

  return [
    checkXMinItems({ field: 'coverage', count, minItems: COVERAGE_QUARTERS }),
    checkItemsLimit({ field: 'coverage', count, maxItems: COVERAGE_QUARTERS }),
    ...data.coverage.flatMap((quarter, index) =>
      checkQuarter(quarter, index, data.coverage[index - 1]?.end ?? null),
    ),
    checkUnavailableReason(data),
  ]
}

function checkQuarter(
  quarter: Document['coverage'][number],
  index: number,
  previousEnd: string | null,
): (FieldIssue | null)[] {
  const field = `coverage[${index}]`
  const isRequired = SEARCHED_QUARTERS.includes(quarter.status)

  return [
    checkXNumber({
      field: `${field}.quarter`,
      value: quarter.quarter,
      min: index + 1,
      max: index + 1,
    }),
    checkXDate({ field: `${field}.start`, value: quarter.start }),
    checkXDate({ field: `${field}.end`, value: quarter.end }),
    checkXDateOrder({ field: `${field}.end`, start: quarter.start, end: quarter.end }),
    checkOverlap(`${field}.start`, quarter.start, previousEnd),
    checkRequiredWhen({ field: `${field}.query`, value: quarter.query, isRequired }),
    checkOptionalText({
      field: `${field}.query`,
      value: quarter.query,
      maxLength: X_MAX_LENGTH.NAME,
    }),
    checkRequiredWhen({ field: `${field}.method`, value: quarter.method, isRequired }),
    checkXOptionalOption({
      field: `${field}.method`,
      value: quarter.method,
      options: Object.values(XSearchMethod),
    }),
    checkXNumber({ field: `${field}.resultsRead`, value: quarter.resultsRead }),
    checkXNumber({ field: `${field}.valid`, value: quarter.valid }),
    checkOption({
      field: `${field}.status`,
      value: quarter.status,
      options: Object.values(XCoverageStatus),
    }),
  ]
}

function checkOverlap(
  field: string,
  start: string,
  previousEnd: string | null,
): FieldIssue | null {
  if (previousEnd === null) {
    return null
  }

  return start > previousEnd ? null : checkXDateOrder({ field, start: previousEnd, end: start })
}

function checkUnavailableReason(data: Document): FieldIssue | null {
  const isUnavailable = data.coverage.some(
    (quarter) => quarter.status === XCoverageStatus.UNAVAILABLE,
  )
  const hasReason = data.limits.missing.some((missing) => missing.field.trim() === 'coverage')

  return isUnavailable && !hasReason
    ? { field: 'limits.missing', code: FieldErrorCode.REQUIRED }
    : null
}
