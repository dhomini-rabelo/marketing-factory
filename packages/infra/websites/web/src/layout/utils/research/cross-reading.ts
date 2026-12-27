import type { ResearchClaim } from '@/api/models/research'

export type CrossReadingRow = {
  id: string
  pain: string
  market: string
  suggests: string
  doesNotProve: string
  claims: { title: string; claim: ResearchClaim }[]
}
