import { useParams } from 'react-router'
import { useSeoRoundsData } from '@/layout/hooks/api/use-seo-rounds-data'
import { formatSeoDate } from '@/pages/seo/utils/format-seo-date'

export function SeoRoundDate() {
  const { projectId = '' } = useParams()
  const rounds = useSeoRoundsData(projectId).state.data

  if (!rounds) return null

  const latest = rounds.find((round) => round.isLatest) ?? rounds[0]

  return (
    <p className="flex items-center whitespace-nowrap text-[12.5px] text-ink-3">
      {latest ? `pesquisa de ${formatSeoDate(latest.collectedAt)}` : 'ainda sem rodada'}
    </p>
  )
}
