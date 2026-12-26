import type { TiktokRoundData } from '@/api/models/tiktok-round-data'

export enum TiktokRoundStatus {
  COMPLETE = 'complete',
  PARTIAL = 'partial',
}

export type TiktokRoundSummary = {
  id: string
  collectedAt: string
  createdAt: string
  savedAt: string
  status: TiktokRoundStatus
  done: number
  total: number
}

export type TiktokBlockCoverage = { block: string; done: number; total: number }

export type TiktokRoundDetails = TiktokRoundSummary & {
  missingQueries: number[]
  blocks: TiktokBlockCoverage[]
  data: TiktokRoundData
}
