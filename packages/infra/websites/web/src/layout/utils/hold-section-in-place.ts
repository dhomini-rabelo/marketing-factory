import { listenToReaderMoves } from '@/layout/utils/listen-to-reader-moves'
import { SECTION_JUMP_EVENT } from '@/layout/utils/section-jump'

const TAKE_OVER_EVENTS = ['pointerdown', 'keydown', 'click', SECTION_JUMP_EVENT]

export function holdSectionInPlace(sectionId: string) {
  if (typeof ResizeObserver === 'undefined') return

  const observer = new ResizeObserver(() => {
    document.getElementById(sectionId)?.scrollIntoView({ behavior: 'instant', block: 'start' })
  })
  const release = () => {
    observer.disconnect()
    stopListeningToReader()
    TAKE_OVER_EVENTS.forEach((event) => window.removeEventListener(event, release))
  }
  const stopListeningToReader = listenToReaderMoves(release)
  TAKE_OVER_EVENTS.forEach((event) => window.addEventListener(event, release))
  observer.observe(document.body)

  return release
}
