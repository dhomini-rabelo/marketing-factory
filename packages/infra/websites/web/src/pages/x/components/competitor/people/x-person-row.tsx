import type { ReactNode } from 'react'
import { ExpandableRow } from '@/layout/components/research/expandable-row'
import type { XRepresentative } from '@/api/models/x-competitor'
import { XExternalLink } from '@/pages/x/components/common/x-external-link'
import { XIndicatorValue } from '@/pages/x/components/common/x-indicator-value'
import { useXRound } from '@/pages/x/contexts/x-round-context'
import { formatXCount, X_LOAD_FAILED, X_NOT_CALCULATED } from '@/pages/x/utils/format-x-number'
import { buildXCompetitorKey } from '@/pages/x/utils/x-competitor-keys'
import { buildXPersonKey, explainXMissingComparison } from '@/pages/x/utils/x-people'

export type XAccountMetric = 'postsPerWeek' | 'medianViews' | 'medianInteractions'

type XPersonRowProps = {
  companyName: string
  person: XRepresentative
  metrics: XAccountMetric[]
  showFollowers: boolean
}

const COMPARISONS = [
  { label: 'Visualizações', versus: 'versusBrand/views', median: 'medianViews' },
  { label: 'Interações', versus: 'versusBrand/interactions', median: 'medianInteractions' },
] as const

export function XPersonRow({ companyName, person, metrics, showFollowers }: XPersonRowProps) {
  const keyOf = (path: string) => buildXPersonKey(companyName, person.handle, path)
  const cells: ReactNode[] = [
    <>
      {person.name} <XExternalLink href={person.url}>@{person.handle}</XExternalLink>
    </>,
    ...(showFollowers
      ? [formatXCount(person.followers, person.followersApproximate)]
      : []),
    ...metrics.map((metric) => <XIndicatorValue key={metric} indicatorKey={keyOf(metric)} />),
    <XPersonBase companyName={companyName} person={person} />,
    <XPersonVersus companyName={companyName} person={person} />,
  ]

  return (
    <ExpandableRow cells={cells} actionLabel="comparar">
      <dl className="grid gap-1.5 pt-2">
        {COMPARISONS.map(({ label, median }) => (
          <div key={median}>
            <dt className="font-bold">{label} (mediana)</dt>
            <dd>
              {person.name}:{' '}
              <XIndicatorValue indicatorKey={keyOf(median)} isFocusTarget={false} /> · conta
              oficial:{' '}
              <XIndicatorValue
                indicatorKey={buildXCompetitorKey(companyName, median)}
                isFocusTarget={false}
              />
            </dd>
          </div>
        ))}
      </dl>
    </ExpandableRow>
  )
}

type XPersonNumbersProps = {
  companyName: string
  person: XRepresentative
}

function XPersonBase({ companyName, person }: XPersonNumbersProps) {
  const { indicators } = useXRound()

  if (!indicators) {
    return X_LOAD_FAILED
  }

  const sampleOf = (path: string) =>
    indicators.indicators.find(
      (item) => item.key === buildXPersonKey(companyName, person.handle, path),
    )?.sample
  const interactions = sampleOf('medianInteractions')
  const views = sampleOf('medianViews')

  if (interactions === undefined && views === undefined) {
    return X_NOT_CALCULATED
  }

  if (interactions === views || views === undefined) {
    return `${interactions} posts`
  }

  return `${views} posts com visualizações · ${interactions ?? 0} com interações`
}

function XPersonVersus({ companyName, person }: XPersonNumbersProps) {
  const { indicators } = useXRound()

  if (!indicators) {
    return X_LOAD_FAILED
  }

  const results = COMPARISONS.map(({ label, versus }) => {
    const key = buildXPersonKey(companyName, person.handle, versus)
    const indicator = indicators.indicators.find((item) => item.key === key)
    const hasValue = indicator !== undefined && indicator.value !== null

    return { label, key, missing: hasValue ? null : explainXMissingComparison(indicator) }
  })
  const [first, second] = results

  if (first.missing && first.missing === second.missing) {
    return <span className="text-ink-2">{first.missing}</span>
  }

  return results.map(({ label, key, missing }) => (
    <span key={key} className="block">
      {label}: {missing ?? <XIndicatorValue indicatorKey={key} />}
    </span>
  ))
}
