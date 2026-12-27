import type { InstagramCollectionSummary } from '@/api/models/instagram'
import type { CalendarPostContent } from '@/api/models/calendar-post'
import type { ChannelSummary, SeoScore } from '@/api/models/channel-analysis'
import type { CompetitorApproval } from '@/api/models/competitor'
import type { DocumentSummary } from '@/api/models/document'
import type { Project } from '@/api/models/project'
import type { SearchSnapshotSummary } from '@/api/models/search-snapshot'
import type { SeoRoundSummary } from '@/api/models/seo'
import type { TiktokRoundSummary } from '@/api/models/tiktok'
import type { XRoundSummary } from '@/api/models/x'

export type ProjectsResponse = { projects: Project[] }

export type DocumentsResponse = { documents: DocumentSummary[] }

export type CalendarPostsResponse = { posts: CalendarPostContent[] }

export type ChannelsResponse = { channels: ChannelSummary[] }

export type SeoScoreResponse = { seoScore: SeoScore | null }

export type SeoRoundsResponse = { rounds: SeoRoundSummary[] }

export type TiktokRoundsResponse = { rounds: TiktokRoundSummary[] }

export type SearchSnapshotsResponse = { snapshots: SearchSnapshotSummary[] }
export type XRoundsResponse = { collectionFormat: number; rounds: XRoundSummary[] }

export type CompetitorsApprovalResponse = { approval: CompetitorApproval }

export type FieldIssueResponse = { field: string; code: string; message: string }

export type ErrorResponse = {
  error: { code: string; message: string; fields?: FieldIssueResponse[] }
}

export type InstagramCollectionsResponse = {
  collections: InstagramCollectionSummary[]
}
