import {
  describeReadingDates,
  listOpenedDomains,
} from '@/pages/channel/tiktok/components/chapters/competitors/utils/opened-pages'
import { useTiktokRound } from '@/pages/channel/tiktok/contexts/tiktok-round-context'
import { NOT_FOUND_IN_OPENED_PAGES } from '@/pages/channel/tiktok/utils/describe-web-absence'

export function CompetitorsOpenedPages() {
  const { round } = useTiktokRound()
  const { competitors: study, web } = round.data
  const domains = listOpenedDomains(web.pages)

  if (domains.length === 0) return <p>nenhuma página de concorrente foi aberta</p>

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-0.5">
      <p>{NOT_FOUND_IN_OPENED_PAGES}.</p>
      <details>
        <summary className="cursor-pointer font-semibold text-brand">ver páginas abertas</summary>
        <p className="pt-1">{domains.join(', ')}</p>
        <p>{describeReadingDates(web.pages, study.sheets)}</p>
      </details>
    </div>
  )
}
