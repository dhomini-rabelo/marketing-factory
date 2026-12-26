import { useState, type ReactNode } from 'react'
import { XNavigationContext } from '@/pages/x/contexts/x-navigation-context'
import { useXRoundId } from '@/pages/x/hooks/use-x-round-id'
import type { XChapterId } from '@/pages/x/utils/x-chapters'
import type { XDestination, XFocusTarget } from '@/pages/x/utils/x-destination'

type XNavigationProviderProps = {
  children: ReactNode
}

type XNavigationState = {
  chapterId: XChapterId
  companyName: string | null
  focusTarget: XFocusTarget | null
  focusRequest: number
  roundId: string | null
}

export function XNavigationProvider({ children }: XNavigationProviderProps) {
  const {
    state: { roundId },
  } = useXRoundId()
  const [navigation, setNavigation] = useState<XNavigationState>({
    chapterId: 'overview',
    companyName: null,
    focusTarget: null,
    focusRequest: 0,
    roundId,
  })

  if (navigation.roundId !== roundId) {
    setNavigation({ ...navigation, roundId, focusTarget: null })
  }

  function openChapter(chapterId: XChapterId) {
    setNavigation((current) => ({ ...current, chapterId, focusTarget: null }))
  }

  function selectCompany(companyName: string) {
    setNavigation((current) => ({
      ...current,
      chapterId: 'companies',
      companyName,
      focusTarget: null,
    }))
  }

  function goTo(destination: XDestination, key: string) {
    setNavigation((current) => ({
      ...current,
      chapterId: destination.chapterId,
      companyName: destination.companyName ?? current.companyName,
      focusTarget: { ...destination, key },
      focusRequest: current.focusRequest + 1,
    }))
  }

  return (
    <XNavigationContext.Provider value={{ ...navigation, openChapter, selectCompany, goTo }}>
      {children}
    </XNavigationContext.Provider>
  )
}
