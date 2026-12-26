import { createContext, useContext } from 'react'
import type { XChapterId } from '@/pages/x/utils/x-chapters'
import type { XDestination, XFocusTarget } from '@/pages/x/utils/x-destination'

export type XNavigationContextValue = {
  chapterId: XChapterId
  companyName: string | null
  focusTarget: XFocusTarget | null
  focusRequest: number
  openChapter: (chapterId: XChapterId) => void
  selectCompany: (companyName: string) => void
  goTo: (destination: XDestination, key: string) => void
}

export const XNavigationContext = createContext<XNavigationContextValue>({
  chapterId: 'overview',
  companyName: null,
  focusTarget: null,
  focusRequest: 0,
  openChapter: () => undefined,
  selectCompany: () => undefined,
  goTo: () => undefined,
})

export function useXNavigation(): XNavigationContextValue {
  return useContext(XNavigationContext)
}
