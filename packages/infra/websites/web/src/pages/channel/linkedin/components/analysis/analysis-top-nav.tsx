import type { UseLinkedinAnalysisDataResult } from '@/layout/hooks/api/use-linkedin-analysis-data'
import { cn } from '@/layout/utils/styles'
import { useCurrentPart } from '@/pages/channel/linkedin/hooks/use-current-part'
import { buildAnalysisParts, type AnalysisPartLink } from '@/pages/channel/linkedin/utils/analysis-parts'
import { scrollToSection } from '@/pages/channel/linkedin/utils/scroll-to-section'

function AnalysisTopNavBar({ parts }: { parts: AnalysisPartLink[] }) {
  const currentId = useCurrentPart(parts.map((part) => part.id))

  return (
    <div
      data-barra-fixa
      className="sticky top-0 z-20 -mx-9 mt-5 flex h-12 items-stretch border-b border-line bg-bg px-9 shadow-1 max-xl:h-auto max-xl:flex-col"
    >
      <nav aria-label="Barra de navegação da análise" className="flex items-stretch max-xl:h-11 max-xl:overflow-x-auto">
        {parts.map((part) => (
          <button
            key={part.id}
            type="button"
            aria-current={part.id === currentId ? 'true' : undefined}
            className={cn(
              'whitespace-nowrap border-b-[3px] border-t-[3px] border-t-transparent px-2 text-[12.5px] font-semibold',
              part.id === currentId ? 'border-b-brand text-ink' : 'border-b-transparent text-ink-3 hover:text-ink',
            )}
            onClick={() => scrollToSection(part.id)}
          >
            {part.label}
          </button>
        ))}
      </nav>
    </div>
  )
}

export function AnalysisTopNav({ analysis }: { analysis: UseLinkedinAnalysisDataResult }) {
  const { data, isLoading, isError, isNotSaved } = analysis.state
  if (isLoading || isError || isNotSaved || !data) return null

  return <AnalysisTopNavBar parts={buildAnalysisParts(data)} />
}
