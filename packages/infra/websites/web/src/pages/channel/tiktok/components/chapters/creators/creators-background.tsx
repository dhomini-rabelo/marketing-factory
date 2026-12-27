import { CreatorsWebParts } from '@/pages/channel/tiktok/components/chapters/creators/creators-web-parts'
import { CollapsedBlock } from '@/pages/channel/tiktok/components/shared/collapsed-block'
import { useTiktokRound } from '@/pages/channel/tiktok/contexts/tiktok-round-context'
import { formatCount } from '@/pages/channel/tiktok/utils/number-format'

export function CreatorsBackground() {
  const { round } = useTiktokRound()
  const { real, payments, webMentions } = round.data.creators
  const confirmed = real.filter((creator) => creator.confirmed)

  return (
    <CollapsedBlock
      id="criadores-fora"
      summary={
        <>
          Lido fora do TikTok: {formatCount(confirmed.length, 'criador confirmado', 'criadores confirmados')},{' '}
          {formatCount(webMentions.length, 'citado em sites', 'citados em sites')} e{' '}
          {formatCount(payments.length, 'valor de pagamento', 'valores de pagamento')}
        </>
      }
    >
      <CreatorsWebParts />
    </CollapsedBlock>
  )
}
