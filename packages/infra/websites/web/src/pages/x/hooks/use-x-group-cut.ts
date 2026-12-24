import { useState } from 'react'
import { useXNavigation } from '@/pages/x/contexts/x-navigation-context'
import { findXFocusedCut, XGroupCut } from '@/pages/x/utils/x-groups'

export function useXGroupCut(competitorName: string) {
  const { focusKey, focusRequest } = useXNavigation()
  const focusedCut = findXFocusedCut(focusKey, competitorName)
  const [selection, setSelection] = useState({
    cut: focusedCut ?? XGroupCut.OPENING,
    request: focusRequest,
  })

  if (selection.request !== focusRequest) {
    setSelection({ cut: focusedCut ?? selection.cut, request: focusRequest })
  }

  function selectCut(cut: XGroupCut) {
    setSelection({ cut, request: focusRequest })
  }

  return { state: { cut: selection.cut }, actions: { selectCut } }
}
