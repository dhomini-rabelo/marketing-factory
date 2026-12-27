import { useEffect, useState } from 'react'
import { RESEARCH_SECTIONS } from '@/pages/instagram/utils/research-sections'

const ACTIVATION_OFFSET = 100
const BOTTOM_TOLERANCE = 8

function findCurrentSectionId() {
  const isAtBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - BOTTOM_TOLERANCE
  if (isAtBottom) return RESEARCH_SECTIONS[RESEARCH_SECTIONS.length - 1].id

  const passed = RESEARCH_SECTIONS.filter(({ id }) => {
    const section = document.getElementById(id)
    return section && section.getBoundingClientRect().top <= ACTIVATION_OFFSET
  })
  return (passed[passed.length - 1] ?? RESEARCH_SECTIONS[0]).id
}

export function useCurrentSection() {
  const [currentSectionId, setCurrentSectionId] = useState(RESEARCH_SECTIONS[0].id)

  useEffect(() => {
    const update = () => setCurrentSectionId(findCurrentSectionId())
    window.addEventListener('scroll', update, { passive: true })
    return () => window.removeEventListener('scroll', update)
  }, [])

  return currentSectionId
}
