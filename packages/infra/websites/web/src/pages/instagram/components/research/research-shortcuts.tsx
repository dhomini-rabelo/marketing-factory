import { cn } from '@/layout/utils/styles'
import { useCurrentSection } from '@/pages/instagram/hooks/use-current-section'
import { useResearchSections } from '@/pages/instagram/hooks/use-research-sections'
import { scrollToSection } from '@/pages/instagram/utils/scroll-to-section'

export function ResearchShortcuts() {
  const sections = useResearchSections()
  const { state, actions } = useCurrentSection(sections)

  function handleShortcutClick(sectionId: string) {
    actions.chooseSection(sectionId)
    scrollToSection(sectionId)
  }

  return (
    <nav
      aria-label="Atalhos da pesquisa"
      className="sticky top-0 z-20 -mx-9 flex h-12 items-stretch gap-3 overflow-x-auto border-b border-line bg-bg px-9 shadow-1"
    >
      <span className="flex items-center whitespace-nowrap text-[11px] font-bold uppercase text-ink-3">Ir para</span>
      {sections.map(({ id, label }) => (
        <button
          key={id}
          type="button"
          aria-current={id === state.currentSectionId ? 'location' : undefined}
          className={cn(
            'whitespace-nowrap border-b-[3px] border-t-[3px] border-t-transparent px-2 text-[12.5px] font-semibold',
            id === state.currentSectionId ? 'border-b-brand text-ink' : 'border-b-transparent text-ink-3 hover:text-ink',
          )}
          onClick={() => handleShortcutClick(id)}
        >
          {label}
        </button>
      ))}
    </nav>
  )
}
