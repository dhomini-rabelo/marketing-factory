import type { YoutubeCompetitor, YoutubeResearch } from '@/api/models/youtube-research'
import { CompetitorDetail } from '@/pages/youtube/components/competitor/competitor-detail'
import { formatCoverage } from '@/pages/youtube/utils/competitor-videos'

type CompetitorAccordionItemProps = {
  competitor: YoutubeCompetitor
  research: YoutubeResearch
  isOpen: boolean
  onToggle: () => void
}

export function CompetitorAccordionItem({ competitor, research, isOpen, onToggle }: CompetitorAccordionItemProps) {
  return (
    <div className="min-w-0 rounded-3 bg-card shadow-1">
      <h4>
        <button type="button" aria-expanded={isOpen} className="flex w-full flex-wrap items-baseline gap-x-3 px-4 py-2.5 text-left" onClick={onToggle}>
          <span className="text-[15px] font-bold">{competitor.name}</span>
          <span className="flex-1 text-[12px] text-ink-3">{formatCoverage(competitor)}</span>
          <span className="text-[12.5px] font-semibold text-brand">{isOpen ? 'fechar' : 'abrir'}</span>
        </button>
      </h4>
      {isOpen && (
        <div role="region" aria-label={`Detalhe de ${competitor.name}`} tabIndex={0} className="overflow-x-auto border-t border-line bg-bg p-2">
          <div className="min-w-[760px]">
            <CompetitorDetail competitor={competitor} research={research} isEmbedded />
          </div>
        </div>
      )}
    </div>
  )
}
