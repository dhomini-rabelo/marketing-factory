import type { TiktokSuggestion } from '@/api/models/tiktok-round-data'
import { OpportunitiesOrigin } from '@/pages/channel/tiktok/components/chapters/opportunities/opportunities-origin'
import { EvidenceView } from '@/pages/channel/tiktok/components/shared/evidence-view'
import { WideTable } from '@/pages/channel/tiktok/components/shared/wide-table'
import { useTiktokRound } from '@/pages/channel/tiktok/contexts/tiktok-round-context'
import { readTiktokPages } from '@/pages/channel/tiktok/utils/brand-readings'
import { readCreatorOrigin } from '@/pages/channel/tiktok/utils/creator-readings'
import { VIDEO_ORIGIN_LABELS } from '@/pages/channel/tiktok/utils/video-origin'

export function OpportunitiesCreatorsTable({ suggestions }: { suggestions: TiktokSuggestion[] }) {
  const { round } = useTiktokRound()
  const study = readTiktokPages(round.data)
  const title = study ? 'Criador para procurar' : 'Criador do Brasil para procurar'
  const countryColumns = study ? [{ label: 'País', width: 150 }] : []
  const columns = [{ label: title, width: 270 }, ...countryColumns, { label: 'Motivo' }, { label: 'Evidência', width: 320 }]
  const describeCountry = (account: string) => {
    if (!study) return null

    const { country, origin } = readCreatorOrigin(study, account)

    return <td className="py-2.5 pr-4 align-top text-[13px]">{country ?? VIDEO_ORIGIN_LABELS[origin]}</td>
  }

  return (
    <div className="rounded-3 bg-card px-4 pb-1 pt-3 shadow-1">
      <WideTable label={title} columns={columns}>
        {suggestions.map((suggestion, index) => (
          <tr key={suggestion.title} className="border-t border-line">
            <th scope="row" className="py-2.5 pr-4 align-top">
              <span className="flex gap-2 text-[14.5px] font-bold leading-snug">
                <span className="text-brand">{index + 1}</span>
                {suggestion.title}
              </span>
            </th>
            {describeCountry(suggestion.title)}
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
