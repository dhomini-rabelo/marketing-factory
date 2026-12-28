import type { MouseEvent, ReactNode } from 'react'
import { cn } from '@/layout/utils/styles'
import { useCenteredItem } from '@/layout/hooks/use-centered-item'
import { useCurrentChapter } from '@/layout/hooks/use-current-chapter'
import type { ResearchChapterLink } from '@/layout/utils/research/research-scope'
import { scrollToSection } from '@/layout/utils/scroll-to-section'

const GUTTER_CLASS_NAMES = {
  narrow: '-mx-6 px-6',
  wide: '-mx-9 px-9',
  fluid: '-mx-6 px-6 max-md:-mx-3 max-md:px-3',
}

type ChapterNavProps = {
  chapters: ResearchChapterLink[]
  gutter?: keyof typeof GUTTER_CLASS_NAMES
  isLinked?: boolean
  children?: ReactNode
}

export function ChapterNav({ chapters, gutter = 'narrow', isLinked = false, children }: ChapterNavProps) {
  const { state } = useCurrentChapter(chapters.map((chapter) => chapter.anchor))
  const navRef = useCenteredItem(state.currentId)
  const Item = isLinked ? 'a' : 'button'

  function handleClick(event: MouseEvent, anchor: string) {
    event.preventDefault()
    scrollToSection(anchor)
  }

  return (
    <div
      className={cn(
        'sticky top-0 z-20 flex h-12 items-stretch justify-between gap-3 border-b border-line bg-bg shadow-1 max-xl:h-auto max-xl:flex-col max-xl:gap-0',
        GUTTER_CLASS_NAMES[gutter],
      )}
    >
      <nav
        ref={navRef}
        aria-label="Capítulos da pesquisa"
        className="relative flex min-w-0 items-stretch overflow-x-auto [scrollbar-width:none] max-xl:h-11"
      >
        {chapters.map((chapter) => (
          <Item
            key={chapter.anchor}
            {...(isLinked ? { href: `#${chapter.anchor}` } : { type: 'button' as const })}
            aria-current={chapter.anchor === state.currentId ? 'true' : undefined}
            className={cn(
              'whitespace-nowrap border-y-[3px] border-t-transparent px-2 text-[12.5px] font-semibold focus-visible:-outline-offset-2',
              chapter.anchor === state.currentId ? 'border-b-brand text-ink' : 'border-b-transparent text-ink-3 hover:text-ink',
              isLinked && 'flex items-center',
            )}
            onClick={(event: MouseEvent) => handleClick(event, chapter.anchor)}
          >
            {chapter.label}
          </Item>
        ))}
      </nav>
      {children && (
        <p data-secao="barra" className="flex flex-wrap items-center gap-x-1.5 text-[12.5px] text-ink-2 max-xl:py-1.5 xl:shrink-0">
          {children}
        </p>
      )}
    </div>
  )
}
