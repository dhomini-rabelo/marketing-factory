import type { AnalysisPartLink } from '@/pages/channel/linkedin/utils/analysis-parts'
import { scrollToSection } from '@/pages/channel/linkedin/utils/scroll-to-section'

export function AnalysisNav({ parts }: { parts: AnalysisPartLink[] }) {
  return (
    <nav aria-label="Partes da análise" className="flex flex-wrap gap-1.5 border-t border-line pt-2.5">
      {parts.map((part) => (
        <button
          key={part.id}
          type="button"
          className="rounded-full border border-line px-3 py-1 text-[12px] font-semibold text-brand hover:border-brand"
          onClick={() => scrollToSection(part.id)}
        >
          {part.label}
        </button>
      ))}
    </nav>
  )
}
