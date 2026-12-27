import { createContext, useContext } from 'react'
import type { Competitor } from '@/api/models/competitor'
import type { TiktokRoundDetails } from '@/api/models/tiktok'

export type TiktokRoundContextValue = {
  projectId: string
  round: TiktokRoundDetails
  competitors: Competitor[]
  hasCompetitorsError: boolean
  isNotCollected: boolean
}

export const TiktokRoundContext = createContext<TiktokRoundContextValue | null>(null)

export function useTiktokRound(): TiktokRoundContextValue {
  const value = useContext(TiktokRoundContext)

  if (!value) {
    throw new Error('useTiktokRound requires TiktokRoundContext')
  }

  return value
}
