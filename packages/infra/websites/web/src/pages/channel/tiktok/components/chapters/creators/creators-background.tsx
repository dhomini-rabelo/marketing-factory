import { CreatorsWebParts } from '@/pages/channel/tiktok/components/chapters/creators/creators-web-parts'
import { useTiktokRound } from '@/pages/channel/tiktok/contexts/tiktok-round-context'
import { formatCount } from '@/pages/channel/tiktok/utils/number-format'

export function CreatorsBackground() {
  const { round } = useTiktokRound()
  const { real, payments, webMentions } = round.data.creators
  const confirmed = real.filter((creator) => creator.confirmed)

  return (
    <details id="criadores-fora" className="scroll-mt-16 rounded-3 border border-line px-4 py-3 max-xl:scroll-mt-24">
      <summary className="cursor-pointer text-[14px] font-bold">
        Lido fora do TikTok: {formatCount(confirmed.length, 'criador confirmado', 'criadores confirmados')},{' '}
        {formatCount(webMentions.length, 'citado em sites', 'citados em sites')} e{' '}
        {formatCount(payments.length, 'valor de pagamento', 'valores de pagamento')}
      </summary>
      <div className="grid grid-cols-[minmax(0,1fr)] gap-3 pt-3">
        <CreatorsWebParts />
      </div>
    </details>
  )
}
