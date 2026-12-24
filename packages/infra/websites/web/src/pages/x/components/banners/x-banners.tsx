import { type XRoundSummary, XTool } from '@/api/models/x'
import { XBanner } from '@/pages/x/components/banners/x-banner'
import { XLastComplete } from '@/pages/x/components/banners/x-last-complete'
import { useXRound } from '@/pages/x/contexts/x-round-context'
import { getXBanner } from '@/pages/x/utils/x-round-state'

type XBannersProps = {
  rounds: XRoundSummary[]
}

export function XBanners({ rounds }: XBannersProps) {
  const { round } = useXRound()
  const progress = getXBanner(round, rounds)

  return (
    <div data-secao="avisos" className="contents">
      {round.tool === XTool.EXAMPLE && (
        <p
          role="note"
          className="sticky top-0 z-30 mt-3 rounded-2 bg-brand-soft px-3.5 py-2.5 text-[13px] font-semibold text-brand-deep shadow-1"
        >
          Dados de exemplo. Não use para decidir.
        </p>
      )}
      <div className="mt-3 grid gap-2">
        {progress && <XBanner>{progress.text}</XBanner>}
        {round.staleSynthesis && (
          <XBanner>
            Há dados mais novos que as conclusões. Copie o prompt para atualizar a síntese.
          </XBanner>
        )}
        <XLastComplete rounds={rounds} />
      </div>
    </div>
  )
}
