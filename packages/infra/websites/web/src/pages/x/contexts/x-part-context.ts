import { createContext, useContext } from 'react'
import type { XCompanyPartId } from '@/pages/x/utils/x-destination'

export const XPartContext = createContext<XCompanyPartId | null>(null)

export function useXPartId(): XCompanyPartId | null {
  return useContext(XPartContext)
}
