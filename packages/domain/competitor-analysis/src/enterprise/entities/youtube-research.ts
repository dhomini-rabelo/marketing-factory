import { Entity, ID } from '@domain/base'
import type { YoutubeResearchChapters } from '@domain/competitor-analysis/enterprise/entities/youtube-research-chapters'

export type YoutubeLanguage = 'pt' | 'en' | 'other'
export type YoutubeVideoType =
  | 'tutorial' | 'review' | 'comparison' | 'list' | 'demo'
  | 'news' | 'institutional' | 'use_case' | 'other'
export type YoutubeCommercialSignal = 'none' | 'affiliate' | 'own_product' | 'sponsored'
export type YoutubeTone = 'positive' | 'negative' | 'mixed' | 'neutral'
export type YoutubeCreatorType =
  | 'general_tutorials' | 'ai_automation' | 'software_reviews' | 'technology' | 'productivity'
  | 'education' | 'niche_professional' | 'business_sales' | 'project_management' | 'other'
export type YoutubeStatementKind =
  | 'praise' | 'criticism' | 'price' | 'privacy' | 'pain' | 'feature_request'
export type YoutubeCommentKind =
  | 'question' | 'usage' | 'praise' | 'criticism' | 'request' | 'objection'
export type YoutubeSearchOccupant = 'creator' | 'unclassified' | 'official' | 'category'

export type TextSegment = { text: string; url: string | null }
export type ResearchNote = { title: string | null; body: TextSegment[] }

export type YoutubeOfficialVideo = {
  id: string
  title: string
  views: number
  durationSeconds: number | null
  publishedAt: string | null
  timesChannelMedian: number | null
  isOutlier: boolean
  likesPerThousandViews: number | null
}

export type YoutubeCompetitor = {
  name: string
  channelUrl: string
  subscribers: number | null
  videosListed: number
  videosReported: number | null
  videosLast30Days: number
  videosLast90Days: number
  videosLast365Days: number
  medianViews: number | null
  maxViews: number | null
  medianDurationSeconds: number | null
  mentions: {
    videos: number
    portuguese: number
    positive: number
    negative: number
    mixed: number
    neutral: number
    withCriticism: number
  }
  notes: ResearchNote[]
  videos: YoutubeOfficialVideo[]
}

export type YoutubeThirdPartyVideo = {
  id: string
  title: string
  channelId: string
  channelName: string
  views: number
  publishedAt: string | null
  language: YoutubeLanguage
  type: YoutubeVideoType
  mainBrand: string | null
  commercialSignal: YoutubeCommercialSignal
  commercialExcerpt: string | null
  sponsor?: string
  timesChannelMedian: number | null
  basis: 'transcript' | 'metadata'
  summary: string | null
  brands: { name: string; tone: YoutubeTone; verdict: string | null }[]
}

export type YoutubeCreator = {
  channelId: string
  name: string
  url: string
  language: YoutubeLanguage
  country: string | null
  subscribers: number | null
  typicalViews: number | null
  videosOnTopic: number
  viewsOnTopic: number
  lastVideoAt: string | null
  type: YoutubeCreatorType | null
  niche: string | null
  fit: 0 | 1 | 2 | 3 | null
  reason: string | null
  evidenceUrl: string | null
  commercialNotes: string | null
}

export type YoutubeOutreach = {
  order: number
  stage: 'brazil' | 'english'
  channelId: string
  proofVideoId: string
  proofLabel: string
  reason: TextSegment[] | null
  caution: TextSegment[]
}

export type YoutubeVideoTypeStats = {
  type: YoutubeVideoType
  language: 'pt' | 'en'
  videos: number
  medianViews: number
  recentVideos: number
  recentMedianViews: number | null
  recentTimesChannelMedian: number | null
  recentTimesSample: number
}

export type YoutubeSearch = {
  term: string
  language: YoutubeLanguage
  filter: string | null
  results: {
    position: number
    videoId: string
    title: string
    channelName: string
    views: number | null
    occupant: YoutubeSearchOccupant
    officialBrand: string | null
  }[]
}

export type YoutubeStatement = {
  videoId: string
  brand: string | null
  kind: YoutubeStatementKind
  topic: string
  language: YoutubeLanguage
  text: string
  quote: string | null
}

export type YoutubeComment = {
  videoId: string
  videoTitle: string
  brand: string | null
  kind: YoutubeCommentKind
  topic: string
  language: YoutubeLanguage
  summary: string
  quote: string | null
  likes: number | null
}

export type YoutubeGap = {
  order: number
  title: string
  audience: string
  searchTerm: string | null
  isBet: boolean
  evidence: TextSegment[]
}

export type YoutubeResearchNotes = Record<
  | 'officialChannels' | 'outliers' | 'everyday' | 'creators' | 'sponsorship' | 'outreach'
  | 'videoTypes' | 'smallChannels' | 'themes' | 'suggestions' | 'searches' | 'mentions'
  | 'allBrands' | 'questions' | 'plan' | 'production' | 'creatorSteps' | 'limits' | 'method',
  ResearchNote[]
>

export type YoutubeResearchDocument = {
  collectedAt: string
  sample: {
    searches: number
    suggestionQueries: number
    videosRead: number
    videosOnTopic: number
    videosWithTranscript: number
    officialVideos: number
    commentsAnalyzed: number
    commentedVideos: number
    creatorsEvaluated: number
  }
  lead: ResearchNote[]
  conclusions: ResearchNote[]
  recommendation: ResearchNote
  notes: YoutubeResearchNotes
  competitors: YoutubeCompetitor[]
  videos: YoutubeThirdPartyVideo[]
  creators: YoutubeCreator[]
  outreach: YoutubeOutreach[]
  videoTypes: YoutubeVideoTypeStats[]
  searches: YoutubeSearch[]
  suggestions: { term: string; language: YoutubeLanguage; items: string[] }[]
  statements: YoutubeStatement[]
  comments: YoutubeComment[]
  gaps: YoutubeGap[]
  chapters?: YoutubeResearchChapters
}

export interface YoutubeResearchProps {
  projectId: ID
  document: YoutubeResearchDocument
}

export class YoutubeResearch extends Entity<YoutubeResearchProps> {
  static create(props: YoutubeResearchProps) {
    return new YoutubeResearch(props)
  }

  static reference(id: ID, props: YoutubeResearchProps) {
    return new YoutubeResearch(props, id)
  }
}
