import { useEffect, useRef, useState } from 'react'
import { findCurrentSection } from '@/layout/utils/find-current-section'
import { listenToReaderMoves } from '@/layout/utils/listen-to-reader-moves'
import { SECTION_JUMP_EVENT } from '@/layout/utils/section-jump'

export function useCurrentChapter(sectionIds: string[]) {
  const [currentId, setCurrentId] = useState(sectionIds[0]!)
  const keptIdRef = useRef<string | null>(null)
  const joinedIds = sectionIds.join('|')

  useEffect(() => {
    const ids = joinedIds.split('|')
    const update = () => {
      if (keptIdRef.current === null) setCurrentId(findCurrentSection(ids))
    }
    const release = () => {
      keptIdRef.current = null
    }
    const keepJumpedChapter = (event: Event) => {
      const jumpedId = (event as CustomEvent<string>).detail
      if (!ids.includes(jumpedId)) return release()
      keptIdRef.current = jumpedId
      setCurrentId(jumpedId)
    }

    if (keptIdRef.current !== null && !ids.includes(keptIdRef.current)) release()
    update()

    window.addEventListener('scroll', update, { passive: true })
    window.addEventListener('resize', update)
    window.addEventListener(SECTION_JUMP_EVENT, keepJumpedChapter)
    const stopListeningToReader = listenToReaderMoves(release)

    return () => {
      window.removeEventListener('scroll', update)
      window.removeEventListener('resize', update)
      window.removeEventListener(SECTION_JUMP_EVENT, keepJumpedChapter)
      stopListeningToReader()
    }
  }, [joinedIds])

  return { state: { currentId } }
}
