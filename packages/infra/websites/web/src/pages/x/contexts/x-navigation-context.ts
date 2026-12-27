import { createContext, useContext } from 'react'
import type { XDestination, XFocusTarget } from '@/pages/x/utils/x-destination'

export type XNavigationContextValue = {
  companyName: string | null
  focusTarget: XFocusTarget | null
  focusRequest: number
  selectCompany: (companyName: string) => void
  goTo: (destination: XDestination, key: string) => void
}

export const XNavigationContext = createContext<XNavigationContextValue>({
  companyName: null,
  focusTarget: null,
  focusRequest: 0,
  selectCompany: () => undefined,
  goTo: () => undefined,
})

export function useXNavigation(): XNavigationContextValue {
  return useContext(XNavigationContext)
}
