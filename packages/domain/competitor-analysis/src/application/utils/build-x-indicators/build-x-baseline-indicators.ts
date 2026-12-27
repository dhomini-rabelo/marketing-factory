import type { XAccount } from '@domain/competitor-analysis/application/utils/build-x-indicators/analyze-x-account'
import {
  measureXMedianViews,
  measureXPostsPerWeek,
} from '@domain/competitor-analysis/application/utils/build-x-indicators/build-x-account-indicators'
import {
  XIndicator,
  XIndicatorUnit,
} from '@domain/competitor-analysis/application/utils/build-x-indicators/x-indicator'
import {
  XMeasure,
  makeXIndicator,
} from '@domain/competitor-analysis/application/utils/build-x-indicators/x-measure'

const REFERENCE_ACCOUNTS = 2

const BASELINE_METRICS: {
  name: string
  unit: XIndicatorUnit
  measure: (account: XAccount) => XMeasure
}[] = [
  {
    name: 'medianInteractions',
    unit: XIndicatorUnit.COUNT,
    measure: (account) => account.medianInteractions,
  },
  { name: 'medianViews', unit: XIndicatorUnit.COUNT, measure: measureXMedianViews },
  { name: 'postsPerWeek', unit: XIndicatorUnit.PER_WEEK, measure: measureXPostsPerWeek },
]

export function buildXBaselineIndicators(accounts: XAccount[]): XIndicator[] {
  const smallest = accounts
    .filter(
      (account) =>
        account.data.profile.followers !== null && account.medianInteractions.value !== null,
    )
    .sort(
      (first, second) =>
        (first.data.profile.followers ?? 0) - (second.data.profile.followers ?? 0),
    )
    .slice(0, REFERENCE_ACCOUNTS)

  return BASELINE_METRICS.flatMap((metric) => {
    const values = smallest.flatMap((account) => metric.measure(account).value ?? [])
    const isComplete = values.length === REFERENCE_ACCOUNTS
    const makeBound = (bound: string, pick: (...numbers: number[]) => number) =>
      makeXIndicator({
        key: `baseline/${metric.name}/${bound}`,
        unit: metric.unit,
        measure: {
          value: isComplete ? pick(...values) : null,
          sample: isComplete ? REFERENCE_ACCOUNTS : 0,
        },
      })

    return [makeBound('low', Math.min), makeBound('high', Math.max)]
  })
}
