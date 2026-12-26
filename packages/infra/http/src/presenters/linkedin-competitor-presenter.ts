import type {
  LinkedinCompetitorData,
  LinkedinCompetitorPayload,
  LinkedinCompetitorSummary,
} from '@domain/competitor-analysis'

export type LinkedinCompetitorHttp = LinkedinCompetitorPayload & {
  name: string
  normalizedName: string
}

export type LinkedinCompetitorSummaryHttp = LinkedinCompetitorSummary

export class LinkedinCompetitorPresenter {
  static toHttp(competitorData: LinkedinCompetitorData): LinkedinCompetitorHttp {
    return {
      name: competitorData.props.name,
      normalizedName: competitorData.props.normalizedName,
      ...competitorData.props.data,
    }
  }

  static toSummaryHttp(summary: LinkedinCompetitorSummary): LinkedinCompetitorSummaryHttp {
    return {
      name: summary.name,
      normalizedName: summary.normalizedName,
      status: summary.status,
      followers: summary.followers,
      collectedAt: summary.collectedAt,
      postCount: summary.postCount,
    }
  }
}
