import { useXChapterId } from '@/pages/x/contexts/x-chapter-context'
import { useXNavigation } from '@/pages/x/contexts/x-navigation-context'

export function useXFocusKey(): string | null {
  const chapterId = useXChapterId()
  const { focusTarget } = useXNavigation()

  return focusTarget?.chapterId === chapterId ? focusTarget.key : null
}
