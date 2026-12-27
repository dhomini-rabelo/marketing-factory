import type { NextFunction, Request, Response } from 'express'
import { ZodError } from 'zod'
import { DangerErrors, DomainError } from '@domain/base'
import {
  InstagramAnswerAlreadySavedError,
  InstagramBlockMismatchError,
  InstagramBlockTruncatedError,
  InstagramCollectionAlreadyOpenError,
  InstagramPartAlreadySavedError,
  MarketResearchChaptersMissingError,
  MarketResearchHomeMarketMismatchError,
  NoActiveCompetitorsError,
  SeoCompetitorAlreadySavedError,
  SeoDocumentAlreadySavedError,
  TiktokRoundRejectedError,
} from '@domain/competitor-analysis'
import { FieldErrorCode, FieldIssue, FieldsValidationError } from '@domain/projects'
import { HttpStatus } from '@modules/utils'
import {
  describeBodyTooLarge,
  describeFieldIssue,
  describeFieldIssues,
  describeHomeMarketMismatch,
  describeMarketResearchChaptersMissing,
  describeNoActiveCompetitors,
  describeNotFound,
  describeTiktokRuleIssue,
  FieldIssueHttp,
} from '@infra/http/services/error-messages'
import { ResearchSchemaError } from '@infra/http/routes/research/research-schema-error'
import { TiktokRoundBodyError } from '@infra/http/routes/tiktok/tiktok-round-body-error'

const BYTES_PER_MEGABYTE = 1024 * 1024

export type ErrorBody = {
  error: {
    code: string
    message: string
    fields?: { field: string; code: string; message: string }[]
    collectionId?: string
    declared?: number | null
    received?: number
  }
}

export function errorHandler(
  error: unknown,
  request: Request,
  response: Response,
  _next: NextFunction,
) {
  const bodyParserErrorType = readBodyParserErrorType(error)

  if (error instanceof FieldsValidationError) {
    return sendValidationError(response, error.fields)
  }

  if (error instanceof TiktokRoundBodyError) {
    return sendTiktokRoundRejection(response, error.fields)
  }

  if (error instanceof TiktokRoundRejectedError) {
    return sendTiktokRoundRejection(response, error.fields.map(describeTiktokRuleIssue))
  }

  if (error instanceof ZodError) {
    return sendValidationError(response, listSchemaIssues(error))
  }

  if (error instanceof ResearchSchemaError) {
    return sendSchemaError(response, error.schemaError)
  }

  if (error instanceof MarketResearchChaptersMissingError) {
    return sendError(response, HttpStatus.CONFLICT, {
      error: {
        code: 'MARKET_RESEARCH_CHAPTERS_MISSING',
        message: describeMarketResearchChaptersMissing(error.missingChapters),
      },
    })
  }

  if (error instanceof MarketResearchHomeMarketMismatchError) {
    return sendError(response, HttpStatus.CONFLICT, {
      error: {
        code: 'MARKET_RESEARCH_HOME_MARKET_MISMATCH',
        message: describeHomeMarketMismatch(error.savedHomeMarket),
      },
    })
  }

  if (error instanceof DomainError && error.response.errorType === DangerErrors.NOT_FOUND) {
    return sendError(response, HttpStatus.NOT_FOUND, {
      error: {
        code: error.response.code,
        message: describeNotFound(error.response.code, error.response.variables),
      },
    })
  }

  if (error instanceof NoActiveCompetitorsError) {
    return sendError(response, HttpStatus.CONFLICT, {
      error: { code: 'NO_ACTIVE_COMPETITORS', message: describeNoActiveCompetitors() },
    })
  }

  if (error instanceof InstagramCollectionAlreadyOpenError) {
    return sendError(response, HttpStatus.CONFLICT, {
      error: {
        code: 'INSTAGRAM_COLLECTION_ALREADY_OPEN',
        message:
          'An Instagram collection is already open, save into it and send startNew only when the person chose a new collection',
        collectionId: error.collectionId,
      },
    })
  }

  if (error instanceof InstagramBlockTruncatedError) {
    return sendError(response, HttpStatus.BAD_REQUEST, {
      error: {
        code: 'INSTAGRAM_BLOCK_TRUNCATED',
        message:
          'The block is incomplete, send it again with every record, its recordCount and the end mark',
        declared: error.declared,
        received: error.received,
      },
    })
  }

  if (error instanceof InstagramBlockMismatchError) {
    return sendError(response, HttpStatus.CONFLICT, {
      error: {
        code: 'INSTAGRAM_BLOCK_MISMATCH',
        message:
          'The block belongs to another step, session or collection date than the one it was sent to',
      },
    })
  }

  if (error instanceof InstagramPartAlreadySavedError) {
    return sendError(response, HttpStatus.CONFLICT, {
      error: {
        code: 'INSTAGRAM_PART_ALREADY_SAVED',
        message: 'Nothing was saved because these fields already hold another value',
        fields: error.fields.map((field) => ({
          field,
          code: 'ALREADY_SAVED',
          message: `${field} already holds another value`,
        })),
      },
    })
  }

  if (error instanceof InstagramAnswerAlreadySavedError) {
    return sendError(response, HttpStatus.CONFLICT, {
      error: {
        code: 'ANSWER_ALREADY_SAVED',
        message: `Nothing was saved because question ${error.questionId} already has a conclusion, send it as answered or partial`,
      },
    })
  }

  if (error instanceof SeoCompetitorAlreadySavedError) {
    return sendError(response, HttpStatus.CONFLICT, {
      error: {
        code: 'SEO_COMPETITOR_ALREADY_SAVED',
        message: 'Competitor already saved in this SEO round',
      },
    })
  }

  if (error instanceof SeoDocumentAlreadySavedError) {
    return sendError(response, HttpStatus.CONFLICT, {
      error: {
        code: 'SEO_DOCUMENT_ALREADY_SAVED',
        message: 'Document already saved in this SEO round',
      },
    })
  }

  if (bodyParserErrorType === 'entity.too.large') {
    return sendError(response, HttpStatus.PAYLOAD_TOO_LARGE, {
      error: {
        code: 'PAYLOAD_TOO_LARGE',
        message: describeBodyTooLarge(request.path, readBodyLimitInMegabytes(error)),
      },
    })
  }

  if (bodyParserErrorType === 'entity.parse.failed') {
    return sendError(response, HttpStatus.BAD_REQUEST, {
      error: { code: 'INVALID_JSON', message: 'Request body is not valid JSON' },
    })
  }

  console.error(error)

  return sendError(response, HttpStatus.INTERNAL_SERVER_ERROR, {
    error: { code: 'INTERNAL_ERROR', message: 'Internal server error' },
  })
}

function sendError(response: Response, status: HttpStatus, body: ErrorBody) {
  return response.status(status).json(body)
}

function sendValidationError(response: Response, issues: FieldIssue[]) {
  return sendError(response, HttpStatus.BAD_REQUEST, {
    error: {
      code: 'VALIDATION_ERROR',
      message: describeFieldIssues(issues),
      fields: issues.map(describeFieldIssue),
    },
  })
}

function sendTiktokRoundRejection(response: Response, fields: FieldIssueHttp[]) {
  return sendError(response, HttpStatus.BAD_REQUEST, {
    error: { code: 'TIKTOK_ROUND_REJECTED', message: describeFieldIssues(fields), fields },
  })
}

function sendSchemaError(response: Response, error: ZodError) {
  const fields = error.issues.flatMap((issue) => {
    const paths =
      issue.code === 'unrecognized_keys' ? issue.keys.map((key) => [...issue.path, key]) : [issue.path]

    return paths.map((path) => {
      const field = formatIssuePath(path)

      return { field, code: issue.code.toUpperCase(), message: `${field}: ${issue.message}` }
    })
  })

  return sendError(response, HttpStatus.BAD_REQUEST, {
    error: {
      code: 'VALIDATION_ERROR',
      message: `Invalid fields: ${fields.map(({ field }) => field).join(', ')}`,
      fields,
    },
  })
}

export function listSchemaIssues(error: ZodError): FieldIssue[] {
  const fields = new Set(
    error.issues.flatMap((issue) =>
      issue.code === 'unrecognized_keys'
        ? issue.keys.map((key) => formatIssuePath([...issue.path, key]))
        : [formatIssuePath(issue.path)],
    ),
  )

  return [...fields].map((field) => ({ field, code: FieldErrorCode.REQUIRED }))
}

export function formatIssuePath(path: PropertyKey[]): string {
  if (path.length === 0) {
    return 'body'
  }

  return path.reduce<string>((formatted, segment, position) => {
    if (typeof segment === 'number') {
      return `${formatted}[${segment}]`
    }

    return position === 0 ? String(segment) : `${formatted}.${String(segment)}`
  }, '')
}

function readBodyLimitInMegabytes(error: unknown): number {
  const { limit } = error as { limit: number }

  return limit / BYTES_PER_MEGABYTE
}

function readBodyParserErrorType(error: unknown): string | undefined {
  const hasType = typeof error === 'object' && error !== null && 'type' in error

  return hasType ? String(error.type) : undefined
}
