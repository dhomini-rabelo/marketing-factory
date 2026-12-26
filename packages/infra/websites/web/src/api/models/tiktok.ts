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
