import { useParams } from 'react-router'
import type { MarketResearch } from '@/api/models/market-research'
import { useCompetitorsData } from '@/layout/hooks/api/use-competitors-data'
import { findChaptersNewerThanSummary } from '@/pages/project-home/utils/find-chapters-newer-than-summary'
import { findUnprofiledCompetitors } from '@/pages/project-home/utils/find-unprofiled-competitors'
import { MARKET_CHAPTER_ORDER, MARKET_CHAPTERS } from '@/pages/project-home/utils/market-chapters'

export function ResearchGaps({ chapters }: { chapters: MarketResearch['chapters'] }) {
  const { projectId = '' } = useParams()
  const { state } = useCompetitorsData(projectId)
  const missingChapters = MARKET_CHAPTER_ORDER.filter((chapterId) => chapters[chapterId] === null)
  const unprofiled = findUnprofiledCompetitors(state.data, chapters.competitors?.data.profiles)

  const newerChapters = findChaptersNewerThanSummary(chapters)

  if (missingChapters.length === 0 && unprofiled.length === 0 && newerChapters.length === 0) return null

  return (
    <div role="note" className="grid gap-1 rounded-2 bg-card px-4 py-3 text-sm font-semibold text-attention shadow-1">
      {missingChapters.length > 0 && (
        <p>Pesquisa incompleta. Capítulos que faltam: {missingChapters.map((chapterId) => MARKET_CHAPTERS[chapterId].label).join(', ')}.</p>
      )}
      {newerChapters.length > 0 && (
        <p>Resumo desatualizado. Capítulos gravados depois dele: {newerChapters.map((chapterId) => MARKET_CHAPTERS[chapterId].label).join(', ')}.</p>
      )}
      {unprofiled.length > 0 && <p>Concorrentes aprovados que faltam em Concorrentes: {unprofiled.join(', ')}.</p>}
    </div>
  )
}
