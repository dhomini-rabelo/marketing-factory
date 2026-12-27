import type { InstagramResolvedSummary } from '@domain/competitor-analysis'

export type InstagramSummaryHttp = Omit<InstagramResolvedSummary, 'updatedAt'> & {
  updatedAt: string
}

export class InstagramSummaryPresenter {
  static toHttp(summary: InstagramResolvedSummary): InstagramSummaryHttp {
    return { ...summary, updatedAt: summary.updatedAt.toISOString() }
  }
}
