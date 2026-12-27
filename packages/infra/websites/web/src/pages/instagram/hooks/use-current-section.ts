import { useEffect, useRef, useState } from 'react'
import type { ResearchSection } from '@/pages/instagram/utils/research-sections'

const ACTIVATION_OFFSET = 100
const BOTTOM_TOLERANCE = 8
const SCROLL_KEYS = new Set(['ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', 'Home', 'End', ' ', 'Tab'])

function findCurrentSectionId(sections: ResearchSection[]) {
  const isAtBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - BOTTOM_TOLERANCE
  if (isAtBottom) return sections[sections.length - 1].id

  const passed = sections.filter(({ id }) => {
    const section = document.getElementById(id)
    return section && section.getBoundingClientRect().top <= ACTIVATION_OFFSET
  })
  return (passed[passed.length - 1] ?? sections[0]).id
}

export function useCurrentSection(sections: ResearchSection[]) {
  const [chosenSectionId, setCurrentSectionId] = useState<string | null>(null)
  const currentSectionId = chosenSectionId ?? sections[0].id
  const isKeepingChosenSectionRef = useRef(false)

  useEffect(() => {
    const update = () => {
      if (!isKeepingChosenSectionRef.current) setCurrentSectionId(findCurrentSectionId(sections))
    }
    const release = () => {
      isKeepingChosenSectionRef.current = false
    }
    const releaseOnScrollKey = (event: KeyboardEvent) => {
      if (SCROLL_KEYS.has(event.key)) release()
    }
    const releaseOnScrollbar = (event: PointerEvent) => {
      if (event.target === document.documentElement) release()
    }
    window.addEventListener('scroll', update, { passive: true })
    window.addEventListener('wheel', release, { passive: true })
    window.addEventListener('touchmove', release, { passive: true })
    window.addEventListener('keydown', releaseOnScrollKey)
    window.addEventListener('pointerdown', releaseOnScrollbar)

    return () => {
      window.removeEventListener('scroll', update)
      window.removeEventListener('wheel', release)
      window.removeEventListener('touchmove', release)
      window.removeEventListener('keydown', releaseOnScrollKey)
      window.removeEventListener('pointerdown', releaseOnScrollbar)
    }
  }, [sections])

  function handleChooseSection(sectionId: string) {
    isKeepingChosenSectionRef.current = true
    setCurrentSectionId(sectionId)
  }

  return { state: { currentSectionId }, actions: { chooseSection: handleChooseSection } }
}
