import type { Competitor } from '@/api/models/competitor'
import type { LinkedinCompetitorHttp } from '@/api/models/linkedin-competitor'
import { buildCompetitorEntries } from '@/pages/channel/linkedin/utils/competitor-entries'

export type CollectionState = 'not-done' | 'partial' | 'complete'

export type ResearchStatus = {
  state: CollectionState
  approvedTotal: number
  collectedNames: string[]
  missingNames: string[]
  partialNames: string[]
  latestCollectedAt: string | null
  latestCollectionDate: string | null
}

const DATE_LENGTH = 10

function findLatestCollectedAt(collectedAtList: string[]): string | null {
  return collectedAtList.reduce<string | null>((latest, current) => {
    if (latest === null) return current
    return new Date(current).getTime() > new Date(latest).getTime() ? current : latest
  }, null)
}

function resolveState(collectedCount: number, missingCount: number, partialCount: number): CollectionState {
  if (collectedCount === 0) return 'not-done'
  return missingCount > 0 || partialCount > 0 ? 'partial' : 'complete'
}

export function buildResearchStatus(approved: Competitor[], fetched: LinkedinCompetitorHttp[]): ResearchStatus {
  const entries = buildCompetitorEntries(approved, fetched)
  const collectedNames = entries.map((entry) => entry.label)
  const missingNames = approved
    .filter((competitor) => !competitor.incorrect && !collectedNames.includes(competitor.name))
    .map((competitor) => competitor.name)
  const partialNames = entries.filter((entry) => entry.data.status === 'partial').map((entry) => entry.label)
  const latestCollectedAt = findLatestCollectedAt(entries.map((entry) => entry.data.collectedAt))

  return {
    state: resolveState(collectedNames.length, missingNames.length, partialNames.length),
    approvedTotal: collectedNames.length + missingNames.length,
    collectedNames,
    missingNames,
    partialNames,
    latestCollectedAt,
    latestCollectionDate: latestCollectedAt === null ? null : latestCollectedAt.slice(0, DATE_LENGTH),
  }
}

export function formatCollectionDate(collectionDate: string): string {
  const [year, month, day] = collectionDate.split('-')
  return `${day}/${month}/${year}`
}
