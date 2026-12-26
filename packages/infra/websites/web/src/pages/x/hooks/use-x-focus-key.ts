import { useXChapterId } from '@/pages/x/contexts/x-chapter-context'
import { useXNavigation } from '@/pages/x/contexts/x-navigation-context'
import { useXPartId } from '@/pages/x/contexts/x-part-context'

export function useXFocusKey(): string | null {
  const chapterId = useXChapterId()
  const partId = useXPartId()
  const { focusTarget } = useXNavigation()

  if (focusTarget?.chapterId !== chapterId) {
    return null
  }

  if (partId !== null && focusTarget.partId !== partId) {
    return null
  }

  return focusTarget.key
}
