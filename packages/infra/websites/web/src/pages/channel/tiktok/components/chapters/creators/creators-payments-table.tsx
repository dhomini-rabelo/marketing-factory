import type { TiktokCreatorPayment, TiktokMarket } from '@/api/models/tiktok-round-data'
import { CreatorsMarketCard } from '@/pages/channel/tiktok/components/chapters/creators/creators-market-card'
import { ExpandableRow } from '@/pages/channel/tiktok/components/expandable-row'
import { ShowMoreButton } from '@/pages/channel/tiktok/components/shared/show-more-button'
import { WebEvidence } from '@/pages/channel/tiktok/components/shared/web-evidence'
import { WideTable } from '@/pages/channel/tiktok/components/shared/wide-table'
import { useCappedItems } from '@/pages/channel/tiktok/hooks/use-capped-items'
import { MARKET_LABELS } from '@/pages/channel/tiktok/utils/markets'
import { useTiktokRound } from '@/pages/channel/tiktok/contexts/tiktok-round-context'
import { describeWebAbsence } from '@/pages/channel/tiktok/utils/describe-web-absence'

const COLUMNS = [
  { label: 'Quem paga ou publica', width: 220 },
  { label: 'Rede', width: 140 },
  { label: 'Valor', width: 300 },
  { label: 'Regra' },
  { label: ' ', width: 62 },
]

type CreatorsPaymentsTableProps = {
  market: TiktokMarket
  payments: TiktokCreatorPayment[]
}

export function CreatorsPaymentsTable({ market, payments }: CreatorsPaymentsTableProps) {
  const { round } = useTiktokRound()
  const { state, actions } = useCappedItems(payments)

  return (
    <CreatorsMarketCard market={market}>
      {payments.length === 0 ? (
        <p className="text-[13px] text-ink-2">{describeWebAbsence(round)}</p>
      ) : (
        <WideTable label={`Quanto se paga: ${MARKET_LABELS[market]}`} columns={COLUMNS}>
          {state.visibleItems.map(({ payer, network, value, rule, evidence }, index) => (
            <ExpandableRow
              key={`${payer}|${network}|${value}|${index}`}
              label={`Fonte de ${payer}`}
              actionLabel="fonte"
              cells={[
                <>
                  <p className="font-bold">{payer}</p>
                  {evidence.warnings.length > 0 && (
                    <p className="text-[11px] font-semibold text-attention">{evidence.warnings.join(' · ')}</p>
                  )}
                </>,
                network,
                value,
                <span className="leading-snug">{rule}</span>,
              ]}
            >
              <div className="py-2">
                <WebEvidence evidence={evidence} />
              </div>
            </ExpandableRow>
          ))}
        </WideTable>
      )}
      <ShowMoreButton hiddenCount={state.hiddenCount} isExpanded={state.isExpanded} onClick={actions.toggle} />
    </CreatorsMarketCard>
  )
}
