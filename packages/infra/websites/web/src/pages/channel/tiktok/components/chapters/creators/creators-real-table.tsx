import type { TiktokMarket, TiktokRealCreator } from '@/api/models/tiktok-round-data'
import { CreatorsMarketCard } from '@/pages/channel/tiktok/components/chapters/creators/creators-market-card'
import { CreatorsSize } from '@/pages/channel/tiktok/components/chapters/creators/creators-size'
import { ExpandableRow } from '@/pages/channel/tiktok/components/expandable-row'
import { ShowMoreButton } from '@/pages/channel/tiktok/components/shared/show-more-button'
import { WebEvidence } from '@/pages/channel/tiktok/components/shared/web-evidence'
import { WideTable } from '@/pages/channel/tiktok/components/shared/wide-table'
import { useCappedItems } from '@/pages/channel/tiktok/hooks/use-capped-items'
import { MARKET_LABELS } from '@/pages/channel/tiktok/utils/markets'
import { NOT_INFORMED } from '@/pages/channel/tiktok/utils/round-values'
import { useTiktokRound } from '@/pages/channel/tiktok/contexts/tiktok-round-context'
import { describeWebAbsence } from '@/pages/channel/tiktok/utils/describe-web-absence'

const COLUMNS = [
  { label: 'Perfil', width: 200 },
  { label: 'Nicho' },
  { label: 'Tamanho e data', width: 220 },
  { label: 'Marcas', width: 240 },
  { label: ' ', width: 62 },
]

type CreatorsRealTableProps = {
  market: TiktokMarket
  creators: TiktokRealCreator[]
}

export function CreatorsRealTable({ market, creators }: CreatorsRealTableProps) {
  const { round } = useTiktokRound()
  const { state, actions } = useCappedItems(creators)

  return (
    <CreatorsMarketCard market={market}>
      {creators.length === 0 ? (
        <p className="text-[13px] text-ink-2">{describeWebAbsence(round)}</p>
      ) : (
        <WideTable label={`Criadores reais: ${MARKET_LABELS[market]}`} columns={COLUMNS}>
          {state.visibleItems.map(({ handle, niche, size, sizeDate, brands, evidence }, index) => (
            <ExpandableRow
              key={`${handle}-${index}`}
              label={`Fonte de ${handle}`}
              actionLabel="fonte"
              cells={[
                <span className="break-words font-bold">{handle}</span>,
                niche ?? NOT_INFORMED,
                <CreatorsSize size={size} sizeDate={sizeDate} />,
                brands ?? NOT_INFORMED,
              ]}
            >
              <div className="py-2">{evidence ? <WebEvidence evidence={evidence} /> : <p>Fonte: {NOT_INFORMED}</p>}</div>
            </ExpandableRow>
          ))}
        </WideTable>
      )}
      <ShowMoreButton hiddenCount={state.hiddenCount} isExpanded={state.isExpanded} onClick={actions.toggle} />
    </CreatorsMarketCard>
  )
}
