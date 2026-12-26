import type { ReactNode } from 'react'
import { cn } from '@/layout/utils/styles'
import { useCenteredItem } from '@/layout/hooks/use-centered-item'
import { useCurrentChapter } from '@/layout/hooks/use-current-chapter'
import type { ResearchChapterLink } from '@/layout/utils/research/research-scope'
import { scrollToSection } from '@/layout/utils/scroll-to-section'

type ChapterNavProps = {
  chapters: ResearchChapterLink[]
  children: ReactNode
}

export function ChapterNav({ chapters, children }: ChapterNavProps) {
  const { state } = useCurrentChapter(chapters.map((chapter) => chapter.anchor))
  const navRef = useCenteredItem(state.currentId)

  return (
    <div className="sticky top-0 z-20 -mx-6 flex h-12 items-stretch justify-between gap-3 border-b border-line bg-bg px-6 shadow-1 max-xl:h-auto max-xl:flex-col max-xl:gap-0">
      <nav ref={navRef} aria-label="Capítulos da pesquisa" className="relative flex items-stretch max-xl:h-11 max-xl:overflow-x-auto">
        {chapters.map((chapter) => (
          <button
            key={chapter.anchor}
            type="button"
            aria-current={chapter.anchor === state.currentId ? 'true' : undefined}
            className={cn(
              'whitespace-nowrap border-y-[3px] border-t-transparent px-2 text-[12.5px] font-semibold',
              chapter.anchor === state.currentId ? 'border-b-brand text-ink' : 'border-b-transparent text-ink-3 hover:text-ink',
            )}
            onClick={() => scrollToSection(chapter.anchor)}
          >
            {chapter.label}
          </button>
        ))}
      </nav>
      <p data-secao="barra" className="flex flex-wrap items-center gap-x-1.5 text-[12.5px] text-ink-2 max-xl:py-1.5">
        {children}
      </p>
    </div>
  )
}
