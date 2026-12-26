import type { FieldIssueHttp } from '@infra/http/services/error-messages'

export class TiktokRoundBodyError extends Error {
  readonly fields: FieldIssueHttp[]

  constructor(fields: FieldIssueHttp[]) {
    super('TikTok round body rejected')
    this.name = 'TiktokRoundBodyError'
    this.fields = fields
  }
}
