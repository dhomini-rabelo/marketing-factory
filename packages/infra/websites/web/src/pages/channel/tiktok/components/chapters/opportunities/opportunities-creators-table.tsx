import type { TiktokSuggestion } from '@/api/models/tiktok-round-data'
import { OpportunitiesOrigin } from '@/pages/channel/tiktok/components/chapters/opportunities/opportunities-origin'
import { EvidenceView } from '@/pages/channel/tiktok/components/shared/evidence-view'
import { WideTable } from '@/pages/channel/tiktok/components/shared/wide-table'

const TITLE = 'Criador do Brasil para procurar'
const COLUMNS = [{ label: TITLE, width: 270 }, { label: 'Motivo' }, { label: 'Evidência', width: 320 }]

export function OpportunitiesCreatorsTable({ suggestions }: { suggestions: TiktokSuggestion[] }) {
  return (
    <div className="rounded-3 bg-card px-4 pb-1 pt-3 shadow-1">
      <WideTable label={TITLE} columns={COLUMNS}>
        {suggestions.map((suggestion, index) => (
          <tr key={suggestion.title} className="border-t border-line">
            <th scope="row" className="py-2.5 pr-4 align-top">
              <span className="flex gap-2 text-[14.5px] font-bold leading-snug">
                <span className="text-brand">{index + 1}</span>
                {suggestion.title}
              </span>
            </th>
            <td className="py-2.5 pr-4 align-top">
              <div className="grid gap-1">
                <p className="text-[13px] leading-relaxed">{suggestion.reason}</p>
                <OpportunitiesOrigin conclusionId={suggestion.conclusionId} />
              </div>
            </td>
            <td className="py-2.5 align-top">
              <div className="grid gap-1">
                <p className="text-[12.5px] font-semibold leading-snug">{suggestion.proof}</p>
                <EvidenceView evidence={suggestion.evidence} />
              </div>
            </td>
          </tr>
        ))}
      </WideTable>
    </div>
  )
}
