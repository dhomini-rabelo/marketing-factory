import express from 'express'
import type { NextFunction, Request, Response } from 'express'
import { FieldErrorCode, FieldsValidationError, POST_IMAGE_MAX_BYTES } from '@domain/projects'

const parseRawBody = express.raw({ type: () => true, limit: POST_IMAGE_MAX_BYTES + 1 })

export function readPostImageBody(request: Request, response: Response, next: NextFunction) {
  parseRawBody(request, response, (error?: unknown) => {
    if (isTooLarge(error)) {
      return next(
        new FieldsValidationError([
          { field: 'file', code: FieldErrorCode.TOO_LARGE, variables: [String(POST_IMAGE_MAX_BYTES)] },
        ]),
      )
    }

    next(error)
  })
}

function isTooLarge(error: unknown): boolean {
  return typeof error === 'object' && error !== null && 'type' in error && error.type === 'entity.too.large'
}
