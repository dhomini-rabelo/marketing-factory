import type { ZodError } from 'zod'

export class ResearchSchemaError extends Error {
  constructor(readonly schemaError: ZodError) {
    super('ResearchSchemaError')
  }
}
