import { CompetitorsWebParts } from '@/pages/channel/tiktok/components/chapters/competitors/competitors-web-parts'
import { describeWebDetails } from '@/pages/channel/tiktok/components/chapters/competitors/utils/describe-web-details'
import { useTiktokRound } from '@/pages/channel/tiktok/contexts/tiktok-round-context'

export function CompetitorsWebDetails() {
  const { round } = useTiktokRound()

  return (
    <details className="rounded-3 border border-line px-4 py-3">
      <summary className="cursor-pointer text-[14px] font-bold">
        {describeWebDetails(round.data.competitors)}
      </summary>
      <div className="grid grid-cols-[minmax(0,1fr)] gap-5 pt-3">
        <CompetitorsWebParts />
      </div>
    </details>
  )
}
