import type { XRoundSummary } from '@/api/models/x'
import { XBanners } from '@/pages/x/components/banners/x-banners'
import { XRoundPeriods } from '@/pages/x/components/header/x-round-periods'

type XCollectStripProps = {
  rounds: XRoundSummary[]
}

export function XCollectStrip({ rounds }: XCollectStripProps) {
  return (
    <div data-secao="faixa" className="mt-2 grid gap-1.5 rounded-2 bg-card px-3.5 py-3 text-[13px] shadow-1">
      <XBanners rounds={rounds} />
      <XRoundPeriods rounds={rounds} />
    </div>
  )
}
