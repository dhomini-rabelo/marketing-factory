import { CompetitorAnalysisErrorCode } from '@domain/competitor-analysis'
import { FieldErrorCode, FieldIssue } from '@domain/projects'
import { SearchPerformanceErrorCode } from '@domain/search-performance'

const BODY_FIELD = 'body'
const BYTES_PER_MEGABYTE = 1024 * 1024
const WHOLE_DOCUMENT_PATH_SEGMENTS = ['/channels/x/rounds/', '/channels/tiktok/rounds']

export type FieldIssueHttp = { field: string; code: string; message: string }

export function describeFieldIssue(issue: FieldIssue): FieldIssueHttp {
  return { field: issue.field, code: issue.code, message: buildFieldMessage(issue) }
}

export function describeFieldIssues(issues: FieldIssue[]): string {
  return `Invalid fields: ${issues.map((issue) => issue.field).join(', ')}`
}

export function describeNotFound(code: string, variables?: string[]): string {
  const messages: Record<string, string> = {
    PROJECT_NOT_FOUND: 'Project not found',
    DOCUMENT_NOT_FOUND: 'Document not found',
    CALENDAR_POST_NOT_FOUND: `No post with date ${variables?.[0]} and title "${variables?.[1]}" in the calendar, copy both exactly as in the calendar table`,
    IMAGE_NOT_FOUND: `No image saved for the post with date ${variables?.[0]} and title "${variables?.[1]}" in slot ${variables?.[2]}`,
    CHANNEL_NOT_FOUND: `Channel not found, use one of: ${variables?.join(', ')}`,
    ANALYSIS_NOT_FOUND: 'Channel analysis not collected yet',
    COMPETITOR_NOT_FOUND: variables?.length
      ? `Competitor not found in the project list: ${variables[0]}. Use one of: ${variables[1]}`
      : 'Competitor not found in the project list',
    MARKET_RESEARCH_NOT_FOUND: 'Market research not saved yet',
    LINKEDIN_ANALYSIS_NOT_FOUND: 'LinkedIn analysis not saved yet',
    SEO_ROUND_NOT_FOUND: 'SEO round not found',
    SEO_COMPETITOR_NOT_FOUND: 'Competitor has no data in this SEO round',
    SEARCH_SNAPSHOT_NOT_FOUND: 'Search snapshot not found',
    YOUTUBE_COLLECTION_NOT_FOUND: 'YouTube collection not recorded yet',
    YOUTUBE_RESEARCH_NOT_FOUND: 'YouTube research not collected yet',
    TIKTOK_ROUND_NOT_FOUND: 'TikTok round not found',
    X_ROUND_NOT_FOUND: 'X round not found',
    X_COMPETITOR_NOT_FOUND: 'Competitor has no data in this X round',
  }

  return messages[code] ?? 'Resource not found'
}

export function describeMarketResearchChaptersMissing(missingChapters: string[]): string {
  return `The summary is saved last, save these chapters first: ${missingChapters.join(', ')}`
}

export function describeHomeMarketMismatch(savedHomeMarket: object): string {
  return `homeMarket differs from the chapters already saved, send exactly ${JSON.stringify(savedHomeMarket)}`
}

export function describeBodyTooLarge(path: string, limitInMegabytes: number): string {
  if (WHOLE_DOCUMENT_PATH_SEGMENTS.some((segment) => path.includes(segment))) {
    return `Request body is larger than ${limitInMegabytes} MB: nothing was saved. Shorten the texts as instructed and resend the whole document; do not split it`
  }

  return `Request body is larger than ${limitInMegabytes} MB, split the content into smaller parts`
}

export function describeNoActiveCompetitors(): string {
  return 'Approval needs at least one competitor not marked as incorrect'
}

function buildFieldMessage(issue: FieldIssue): string {
  const limit = issue.variables?.[0]

  if (issue.code === FieldErrorCode.REQUIRED) {
    return `${issue.field} is required`
  }

  if (issue.code === FieldErrorCode.TOO_LONG && issue.field === BODY_FIELD) {
    return `${issue.field} must have at most ${limit} characters, split the content into smaller documents`
  }

  if (issue.code === FieldErrorCode.TOO_LONG) {
    return `${issue.field} must have at most ${limit} characters`
  }

  if (issue.code === FieldErrorCode.TOO_LARGE) {
    return `${issue.field} must have at most ${Number(limit) / BYTES_PER_MEGABYTE} MB`
  }

  if (issue.code === FieldErrorCode.INVALID_OPTION && issue.variables?.length) {
    return `${issue.field} has an invalid option, use one of: ${issue.variables.join(', ')}`
  }

  if (issue.code === FieldErrorCode.INVALID_OPTION) {
    return `${issue.field} has an invalid option`
  }

  if (issue.code === CompetitorAnalysisErrorCode.INVALID_URL) {
    return `${issue.field} must be an http or https link`
  }

  if (issue.code === CompetitorAnalysisErrorCode.INVALID_SCORE) {
    return `${issue.field} must be an integer from 0 to 10`
  }

  if (issue.code === CompetitorAnalysisErrorCode.TOO_MANY_ITEMS) {
    return `${issue.field} must have at most ${limit} items`
  }

  if (issue.code === CompetitorAnalysisErrorCode.DUPLICATED_NAME) {
    return `${issue.field} is duplicated in the list`
  }

  if (issue.code === CompetitorAnalysisErrorCode.INVALID_NUMBER) {
    return `${issue.field} must be a whole number inside the allowed range`
  }

  if (issue.code === CompetitorAnalysisErrorCode.INVALID_DATE) {
    return `${issue.field} must be an existing date, in the expected format and inside the allowed period`
  }

  if (issue.code === CompetitorAnalysisErrorCode.INVALID_POST_URL) {
    return `${issue.field} must be an x.com or twitter.com post link with /status/{number}`
  }

  if (issue.code === CompetitorAnalysisErrorCode.UNKNOWN_REFERENCE) {
    return `${issue.field} points to something that does not exist`
  }

  if (issue.code === CompetitorAnalysisErrorCode.INVALID_TEXT) {
    return `${issue.field} has half an emoji or a broken character, rewrite the text`
  }

  if (issue.code === CompetitorAnalysisErrorCode.DUPLICATED_POST) {
    return `${issue.field} repeats a post already in the list`
  }

  if (issue.code === FieldErrorCode.INVALID_TITLE) {
    return `${issue.field} must contain letters or numbers`
  }

  if (issue.code === SearchPerformanceErrorCode.NEGATIVE_NUMBER) {
    return `${issue.field} must not be negative`
  }

  if (issue.code === SearchPerformanceErrorCode.CLICKS_ABOVE_IMPRESSIONS) {
    return `${issue.field} must not be greater than impressions`
  }

  if (issue.code === SearchPerformanceErrorCode.POSITION_BELOW_ONE) {
    return `${issue.field} must be at least 1 when there are impressions`
  }

  if (issue.code === SearchPerformanceErrorCode.CTR_OUT_OF_RANGE) {
    return `${issue.field} must be a percentage from 0 to 100`
  }

  if (issue.code === SearchPerformanceErrorCode.END_BEFORE_START) {
    return `${issue.field} must not be before periodStart`
  }

  if (issue.code === SearchPerformanceErrorCode.END_AFTER_COLLECTION) {
    return `${issue.field} must not be after collectedAt`
  }

  if (issue.code === SearchPerformanceErrorCode.SUM_ABOVE_TOTAL) {
    return `${issue.field} is lower than the sum of the queries (${limit})`
  }

  if (issue.code === SearchPerformanceErrorCode.TOO_MANY_ROWS) {
    return `${issue.field} must have at most ${limit} rows, export from the Search Console screen, which stops at 1000`
  }

  return `${issue.field} is invalid`
}
