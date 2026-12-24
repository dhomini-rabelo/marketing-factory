import { XIndicatorValue } from '@/pages/x/components/common/x-indicator-value'
import { XSpacesPart } from '@/pages/x/components/overview/x-spaces-part'
import { useXRound } from '@/pages/x/contexts/x-round-context'
import { formatXCount, X_LOAD_FAILED } from '@/pages/x/utils/format-x-number'
import {
  listXReferenceAccounts,
  X_BASELINE_METRICS,
  X_REFERENCE_ACCOUNTS,
} from '@/pages/x/utils/x-baseline'

export function XBaseline() {
  const { round, indicators } = useXRound()
  const accounts = listXReferenceAccounts(round.competitors, indicators?.indicators ?? [])
  const hasEnough = accounts.length === X_REFERENCE_ACCOUNTS

  return (
    <XSpacesPart title="Régua de partida">
      {!indicators && <p className="text-ink-2">{X_LOAD_FAILED}</p>}
      {indicators && !hasEnough && (
        <p className="text-ink-2">A régua precisa de duas contas gravadas</p>
      )}
      {hasEnough && (
        <div className="grid gap-1.5 rounded-3 bg-card px-3.5 py-2.5 text-[13px] shadow-1">
          <dl className="grid gap-1.5">
            {X_BASELINE_METRICS.map(({ name, label }) => (
              <div key={name} className="flex flex-wrap gap-x-2">
                <dt className="font-semibold">{label}:</dt>
                <dd>
                  de <XIndicatorValue indicatorKey={`baseline/${name}/low`} /> a{' '}
                  <XIndicatorValue indicatorKey={`baseline/${name}/high`} />
                </dd>
              </div>
            ))}
          </dl>
          <p className="text-ink-2">
            As duas menores contas lidas:{' '}
            {accounts
              .map(
                (account) =>
                  `${account.name} (${formatXCount(account.followers, account.isApproximate)} seguidores, ${account.postsSample} posts na conta)`,
              )
              .join(' e ')}
            .
          </p>
        </div>
      )}
    </XSpacesPart>
  )
}
