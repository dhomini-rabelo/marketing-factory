import { useEffect, useState } from 'react'
import { findCurrentSection } from '@/pages/youtube/utils/find-current-section'

export function useCurrentChapter(sectionIds: string[]) {
  const [currentId, setCurrentId] = useState(sectionIds[0]!)
  const joinedIds = sectionIds.join('|')

  useEffect(() => {
    const update = () => setCurrentId(findCurrentSection(joinedIds.split('|')))
    window.addEventListener('scroll', update, { passive: true })
    return () => window.removeEventListener('scroll', update)
  }, [joinedIds])

  return { state: { currentId } }
}
