import { useState, type ReactNode } from 'react'
import { XNavigationContext } from '@/pages/x/contexts/x-navigation-context'
import { X_OVERVIEW_TAB, type XTab } from '@/pages/x/utils/x-tab'

type XNavigationProviderProps = {
  children: ReactNode
}

type XNavigationState = {
  tab: XTab
  focusKey: string | null
  focusRequest: number
}

export function XNavigationProvider({ children }: XNavigationProviderProps) {
  const [navigation, setNavigation] = useState<XNavigationState>({
    tab: X_OVERVIEW_TAB,
    focusKey: null,
    focusRequest: 0,
  })

  function openTab(tab: XTab) {
    setNavigation((current) => ({ ...current, tab, focusKey: null }))
  }

  function goTo(tab: XTab, focusKey: string) {
    setNavigation((current) => ({ tab, focusKey, focusRequest: current.focusRequest + 1 }))
  }

  return (
    <XNavigationContext.Provider value={{ ...navigation, openTab, goTo }}>
      {children}
    </XNavigationContext.Provider>
  )
}
