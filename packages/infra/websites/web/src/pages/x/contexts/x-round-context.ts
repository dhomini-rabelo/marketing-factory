import { createContext, useContext } from 'react'
import type { XIndicators, XRound, XRoundSummary } from '@/api/models/x'

export type XRoundContextValue = {
  projectId: string
  summary: XRoundSummary
  round: XRound
  indicators: XIndicators | undefined
  areIndicatorsFailed: boolean
}

export const XRoundContext = createContext<XRoundContextValue | null>(null)

export function useXRound(): XRoundContextValue {
  const value = useContext(XRoundContext)

  if (!value) {
    throw new Error('useXRound requires XRoundContext')
  }

  return value
}
