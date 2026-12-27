import type { XRoundSummary } from '@/api/models/x'
import { XBanners } from '@/pages/x/components/banners/x-banners'
import { XCollectActions } from '@/pages/x/components/header/x-collect-actions'
import { XRoundPeriods } from '@/pages/x/components/header/x-round-periods'

type XCollectStripProps = {
  rounds: XRoundSummary[]
}

export function XCollectStrip({ rounds }: XCollectStripProps) {
  return (
    <div
      data-secao="faixa"
      className="relative mt-2 flex flex-wrap items-start gap-x-6 gap-y-3 rounded-2 bg-card px-3.5 py-3 shadow-1"
    >
      <div className="grid min-w-0 flex-1 basis-72 gap-1.5 text-[13px]">
        <XBanners rounds={rounds} />
        <XRoundPeriods rounds={rounds} />
      </div>
      <XCollectActions rounds={rounds} />
    </div>
  )
}
