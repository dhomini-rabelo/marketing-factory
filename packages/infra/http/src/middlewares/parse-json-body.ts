import express from 'express'

const MEGABYTE = 1024 * 1024

export const BODY_LIMIT_BYTES = MEGABYTE
export const X_DOCUMENT_BODY_LIMIT_BYTES = 5 * MEGABYTE

export const parseJsonBody = express.json({ limit: BODY_LIMIT_BYTES })
export const parseXDocumentBody = express.json({ limit: X_DOCUMENT_BODY_LIMIT_BYTES })
