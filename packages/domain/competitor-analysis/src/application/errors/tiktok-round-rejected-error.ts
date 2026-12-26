import type { FieldIssue } from '@domain/projects'

export enum TiktokRoundRule {
  DUPLICATED_QUERY = 'DUPLICATED_QUERY',
  TOO_MANY_PAGES = 'TOO_MANY_PAGES',
  TOO_MANY_COMPETITOR_PAGES = 'TOO_MANY_COMPETITOR_PAGES',
  TOO_MANY_SEARCHES = 'TOO_MANY_SEARCHES',
  PAGE_NOT_LISTED = 'PAGE_NOT_LISTED',
  TOO_MANY_ADS = 'TOO_MANY_ADS',
  TOO_MANY_COMPETITOR_ADS = 'TOO_MANY_COMPETITOR_ADS',
  TOO_MANY_CREATORS = 'TOO_MANY_CREATORS',
  STUDY_NOT_OPENED = 'STUDY_NOT_OPENED',
  CONCLUSION_WITHOUT_SUPPORT = 'CONCLUSION_WITHOUT_SUPPORT',
  CONCLUSION_WITH_EXAMPLE = 'CONCLUSION_WITH_EXAMPLE',
  UNKNOWN_REFERENCE = 'UNKNOWN_REFERENCE',
  BANNED_INSPIRATION = 'BANNED_INSPIRATION',
}

export class TiktokRoundRejectedError extends Error {
  constructor(public readonly fields: FieldIssue[]) {
    super(`TiktokRoundRejectedError ${fields.map((issue) => `${issue.field}:${issue.code}`).join(', ')}`)
  }
}
