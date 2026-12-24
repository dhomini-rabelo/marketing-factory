import { CompetitorAnalysisErrorCode } from '@domain/competitor-analysis'
import { FieldErrorCode, FieldIssue } from '@domain/projects'
import { X_DOCUMENT_BODY_LIMIT_BYTES } from '@infra/http/middlewares/parse-json-body'

const BODY_FIELD = 'body'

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
    CHANNEL_NOT_FOUND: `Channel not found, use one of: ${variables?.join(', ')}`,
    ANALYSIS_NOT_FOUND: 'Channel analysis not collected yet',
    COMPETITOR_NOT_FOUND: 'Competitor not found in the project list',
    SEO_ROUND_NOT_FOUND: 'SEO round not found',
    SEO_COMPETITOR_NOT_FOUND: 'Competitor has no data in this SEO round',
    X_ROUND_NOT_FOUND: 'X round not found',
    X_COMPETITOR_NOT_FOUND: 'Competitor has no data in this X round',
  }

  return messages[code] ?? 'Resource not found'
}

export function describeBodyTooLarge(limitInBytes: number | undefined): string {
  if (limitInBytes === X_DOCUMENT_BODY_LIMIT_BYTES) {
    return 'Request body is larger than 5 MB: nothing was saved. Shorten the texts as instructed and resend the whole document; do not split it'
  }

  return 'Request body is larger than 1 MB, split the content into smaller parts'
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

  return `${issue.field} is invalid`
}
