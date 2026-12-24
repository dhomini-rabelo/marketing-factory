import { XPeriod, buildXPeriod } from '@domain/competitor-analysis/application/utils/build-x-period'
import { XRoundCheck, checkXRound } from '@domain/competitor-analysis/application/utils/check-x-round'
import { listXSignalTopics } from '@domain/competitor-analysis/application/utils/list-x-signal-topics'
import { orderXCompetitors } from '@domain/competitor-analysis/application/utils/order-x-competitors'
import type { XCompetitorData } from '@domain/competitor-analysis/enterprise/entities/x-competitor-data'
import type { XRound } from '@domain/competitor-analysis/enterprise/entities/x-round'
import type { XRoundDocument } from '@domain/competitor-analysis/enterprise/entities/x-round-document'

export type XRoundSummary = XRoundCheck & {
  round: XRound
  period: XPeriod
  savedCompetitorsCount: number
  signalTopics: string[]
}

export function buildXRoundSummary(input: {
  round: XRound
  competitors: XCompetitorData[]
  documents: XRoundDocument[]
}): XRoundSummary {
  const expectedCompetitors = input.round.props.expectedCompetitors

  return {
    ...checkXRound(input),
    round: input.round,
    period: buildXPeriod(input.round.props.startedAt),
    savedCompetitorsCount: orderXCompetitors(expectedCompetitors, input.competitors).length,
    signalTopics: listXSignalTopics({
      expectedCompetitors,
      competitors: input.competitors,
      documents: input.documents,
    }),
  }
}
