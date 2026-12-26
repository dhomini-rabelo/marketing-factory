import { useEffect, useState } from 'react'
import { findCurrentSection } from '@/pages/reddit/utils/reddit-sections'

export function useCurrentSection(sectionIds: string[]) {
  const [currentId, setCurrentId] = useState(sectionIds[0]!)
  const joinedIds = sectionIds.join('|')

  useEffect(() => {
    const update = () => setCurrentId(findCurrentSection(joinedIds.split('|')))
    update()
    window.addEventListener('scroll', update, { passive: true })
    window.addEventListener('resize', update)

    return () => {
      window.removeEventListener('scroll', update)
      window.removeEventListener('resize', update)
    }
  }, [joinedIds])

  return { state: { currentId } }
}
