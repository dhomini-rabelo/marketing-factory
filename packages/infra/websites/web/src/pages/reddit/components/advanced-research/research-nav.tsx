import { useEffect, useRef, type MouseEvent } from 'react'
import { useCurrentSection } from '@/pages/reddit/hooks/use-current-section'
import type { ResearchNavItem } from '@/pages/reddit/utils/build-research-page'
import { scrollToSection } from '@/pages/reddit/utils/reddit-sections'
import { cn } from '@/layout/utils/styles'

const LINK_CLASS = 'flex items-center whitespace-nowrap border-y-3 border-transparent px-2 text-[12.5px] font-semibold'
const SCROLL_GUTTER = 24

type ResearchNavProps = {
  items: ResearchNavItem[]
  openCount: number
}

export function ResearchNav({ items, openCount }: ResearchNavProps) {
  const currentSection = useCurrentSection(items.map((item) => item.id))
  const { currentId } = currentSection.state
  const navRef = useRef<HTMLElement>(null)

  useEffect(() => {
    const nav = navRef.current!
    const link = nav.querySelector<HTMLElement>('[aria-current]')
    if (!link) return

    const start = link.offsetLeft - nav.offsetLeft
    const isHidden = start < nav.scrollLeft || start + link.offsetWidth > nav.scrollLeft + nav.clientWidth
    if (isHidden) nav.scrollLeft = start - SCROLL_GUTTER
  }, [currentId])

  function handleClick(event: MouseEvent, sectionId: string) {
    event.preventDefault()
    scrollToSection(sectionId)
  }

  return (
    <div className="sticky top-0 z-20 -mx-9 flex h-12 justify-between gap-3 border-b border-line bg-bg px-7 shadow-1">
      <nav ref={navRef} aria-label="Partes da pesquisa" className="flex min-w-0 overflow-x-auto [scrollbar-width:none]">
        {items.map((item) => (
          <a
            key={item.id}
            href={`#${item.id}`}
            aria-current={item.id === currentId ? 'true' : undefined}
            onClick={(event) => handleClick(event, item.id)}
            className={cn(LINK_CLASS, item.id === currentId ? 'border-b-brand text-ink' : 'text-ink-3 hover:text-ink')}
          >
            {item.name}
          </a>
        ))}
      </nav>
      <a
        href="#cobertura"
        onClick={(event) => handleClick(event, 'cobertura')}
        className="flex items-center gap-1 whitespace-nowrap pr-2 text-[12.5px] text-ink-2 max-md:hidden"
      >
        <b className="text-ink">{openCount}</b> sem resposta
      </a>
    </div>
  )
}
