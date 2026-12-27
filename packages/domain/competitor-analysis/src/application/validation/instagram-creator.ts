import { CompetitorAnalysisErrorCode } from '@domain/competitor-analysis/application/errors/competitor-analysis-error-code'
import {
  checkOptionalUrl,
  checkTextField,
  checkUrl,
  validateFieldIssues,
} from '@domain/competitor-analysis/application/validation/field-issues'
import {
  checkMissingReasons,
  checkReasonsOfMeasuredFields,
  checkReasonsOfUnknownFields,
} from '@domain/competitor-analysis/application/validation/measured-fields'
import { checkPersonHandle } from '@domain/competitor-analysis/application/validation/person-handle'
import type {
  InstagramCreator,
  InstagramCreatorFollowers,
} from '@domain/competitor-analysis/enterprise/entities/instagram-creator'
import { FieldErrorCode, FieldIssue } from '@domain/projects'

const MAX_PUBLISHED_NUMBER_LENGTH = 100
const MAX_DESCRIPTION_LENGTH = 200
const INSTAGRAM_HANDLE_PATTERN = /^[a-z0-9._]{1,30}$/

export function validateInstagramCreatorDelivery(delivered: InstagramCreator): void {
  const isFoundThroughMissing = delivered.foundThrough.length === 0

  validateFieldIssues([
    checkHandle(delivered.handle),
    ...checkDescription({ field: 'areaDetail', value: delivered.areaDetail }),
    ...checkDescription({ field: 'audience', value: delivered.audience }),
    isFoundThroughMissing ? { field: 'foundThrough', code: FieldErrorCode.REQUIRED } : null,
    ...checkFollowers(delivered.followers),
    ...delivered.foundThrough.map((found, position) =>
      checkOptionalUrl({ field: `foundThrough[${position}].url`, value: found.url }),
    ),
    ...(delivered.connections ?? []).map((connection, position) =>
      checkUrl({ field: `connections[${position}].url`, value: connection.url }),
    ),
  ])
}

export function validateInstagramCreator(input: {
  creator: InstagramCreator
  delivered: InstagramCreator
}): void {
  const stored = {
    fields: readMeasuredCreatorFields(input.creator),
    notMeasured: input.creator.notMeasured,
  }
  const delivered = {
    fields: readMeasuredCreatorFields(input.delivered),
    notMeasured: input.delivered.notMeasured,
  }

  validateFieldIssues([
    ...checkMissingReasons(stored),
    ...checkReasonsOfMeasuredFields(delivered),
    ...checkReasonsOfUnknownFields(delivered),
  ])
}

export function readMeasuredCreatorFields(creator: InstagramCreator): Record<string, unknown> {
  return {
    accountType: creator.accountType,
    area: creator.area,
    areaDetail: creator.areaDetail,
    audience: creator.audience,
    profileUnavailable: creator.profileUnavailable,
    followers: creator.followers,
    connections: creator.connections,
    hasPartnershipNotice: creator.hasPartnershipNotice,
  }
}

function checkHandle(handle: string): FieldIssue | null {
  if (!handle) {
    return { field: 'handle', code: FieldErrorCode.REQUIRED }
  }

  if (!INSTAGRAM_HANDLE_PATTERN.test(handle)) {
    return { field: 'handle', code: CompetitorAnalysisErrorCode.INVALID_HANDLE }
  }

  return null
}

function checkDescription(input: { field: string; value: string | null }): (FieldIssue | null)[] {
  const { field, value } = input

  if (value === null) {
    return []
  }

  return [
    checkTextField({ field, value, maxLength: MAX_DESCRIPTION_LENGTH }),
    checkPersonHandle({ field, value }),
  ]
}

function checkFollowers(followers: InstagramCreatorFollowers | null): (FieldIssue | null)[] {
  if (!followers) {
    return []
  }

  const isDateMissing = Number.isNaN(followers.readAt.getTime())
  const isFromInstagramOnly = followers.isInstagramOnly === true

  return [
    isDateMissing ? { field: 'followers.readAt', code: FieldErrorCode.REQUIRED } : null,
    checkTextField({
      field: 'followers.asPublished',
      value: followers.asPublished ?? '',
      maxLength: MAX_PUBLISHED_NUMBER_LENGTH,
    }),
    checkUrl({ field: 'followers.sourceUrl', value: followers.sourceUrl ?? '' }),
    isFromInstagramOnly
      ? null
      : {
          field: 'followers.isInstagramOnly',
          code: FieldErrorCode.INVALID_OPTION,
          variables: ['true'],
        },
  ]
}
