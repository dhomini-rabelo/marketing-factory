import { XTableCard } from '@/pages/x/components/common/x-table-card'
import { type XCompetitor, XStageStatus } from '@/api/models/x'
import { DataTable } from '@/layout/components/research/data-table'
import { XPeoplePart } from '@/pages/x/components/chapters/people/x-people-part'
import { XExternalLink } from '@/pages/x/components/common/x-external-link'
import { XIndicatorValue } from '@/pages/x/components/common/x-indicator-value'
import { XPartState } from '@/pages/x/components/common/x-part-state'
import {
  type XAccountMetric,
  XPersonRow,
} from '@/pages/x/components/competitor/people/x-person-row'
import { useXRound } from '@/pages/x/contexts/x-round-context'
import { buildXCompetitorKey } from '@/pages/x/utils/x-competitor-keys'
import { buildXPersonKey, rankXRepresentatives } from '@/pages/x/utils/x-people'

type XPeopleAccountsProps = {
  competitors: XCompetitor[]
  companies?: { read: number; total: number }
}

const METRIC_LABELS: Record<XAccountMetric, string> = {
  postsPerWeek: 'Posts por semana',
  medianViews: 'Mediana de visualizações',
  medianInteractions: 'Mediana de interações',
}

export function XPeopleAccounts({ competitors, companies }: XPeopleAccountsProps) {
  return (
    <XPeoplePart
      part="accounts"
      title="Marca ou pessoa"
      note="A diferença não prova causa. O tamanho da conta também explica o resultado."
    >
      <XPartState
        what="a conta oficial ao lado das pessoas"
        stage={XStageStatus.DONE}
        hasData
        companies={companies}
      >
        {competitors.map((competitor) => (
          <XCompanyAccounts key={competitor.name} competitor={competitor} />
        ))}
      </XPartState>
    </XPeoplePart>
  )
}

function XCompanyAccounts({ competitor }: { competitor: XCompetitor }) {
  const { indicators } = useXRound()
  const { name, profile, representatives } = competitor
  const hasValue = (key: string) =>
    indicators?.indicators.some((item) => item.key === key && item.value !== null)
  const isShown = (path: string) =>
    !indicators ||
    hasValue(buildXCompetitorKey(name, path)) ||
    representatives.some((person) => hasValue(buildXPersonKey(name, person.handle, path)))
  const metrics = (Object.keys(METRIC_LABELS) as XAccountMetric[]).filter(isShown)
  const showFollowers =
    !indicators ||
    hasValue(buildXCompetitorKey(name, 'followers')) ||
    representatives.some((person) => person.followers !== null)
  const columns = [
    'Conta',
    ...(showFollowers ? ['Seguidores'] : []),
    ...metrics.map((metric) => METRIC_LABELS[metric]),
    'Base',
    'Contra a oficial',
    'Comparar',
  ]

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-1.5">
      <h4 className="font-bold">{name}</h4>
      <XTableCard>
        <DataTable label={`Marca ou pessoa em ${name}`} columns={columns} hasActionColumn>
          <tr className="border-t border-line align-top">
            <td className="py-2 pr-2 font-bold">
              Conta oficial{' '}
              {profile.handle && (
                <XExternalLink href={`https://x.com/${profile.handle}`}>
                  @{profile.handle}
                </XExternalLink>
              )}
            </td>
            {showFollowers && (
              <td className="py-2 pr-2">
                <XIndicatorValue indicatorKey={buildXCompetitorKey(name, 'followers')} />
              </td>
            )}
            {metrics.map((metric) => (
              <td key={metric} className="py-2 pr-2">
                <XIndicatorValue
                  indicatorKey={buildXCompetitorKey(name, metric)}
                  isFocusTarget={false}
                />
              </td>
            ))}
            <td colSpan={3} className="py-2 text-ink-3">
              é a base da comparação
            </td>
          </tr>
          {rankXRepresentatives(representatives).map((person) => (
            <XPersonRow
              key={person.handle}
              companyName={name}
              person={person}
              metrics={metrics}
              showFollowers={showFollowers}
            />
          ))}
        </DataTable>
      </XTableCard>
    </div>
  )
}
