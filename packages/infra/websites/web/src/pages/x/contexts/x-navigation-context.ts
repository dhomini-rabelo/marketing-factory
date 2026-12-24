import { createContext, useContext } from 'react'
import { X_OVERVIEW_TAB, type XTab } from '@/pages/x/utils/x-tab'

export type XNavigationContextValue = {
  tab: XTab
  focusKey: string | null
  focusRequest: number
  openTab: (tab: XTab) => void
  goTo: (tab: XTab, focusKey: string) => void
}

export const XNavigationContext = createContext<XNavigationContextValue>({
  tab: X_OVERVIEW_TAB,
  focusKey: null,
  focusRequest: 0,
  openTab: () => undefined,
  goTo: () => undefined,
})

export function useXNavigation(): XNavigationContextValue {
  return useContext(XNavigationContext)
}
