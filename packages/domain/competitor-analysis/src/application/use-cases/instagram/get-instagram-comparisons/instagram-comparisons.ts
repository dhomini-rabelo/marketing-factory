import type { ID } from '@domain/base'
import type {
  InstagramOpeningType,
  InstagramProductMoment,
} from '@domain/competitor-analysis/enterprise/entities/instagram-post'
import type { InstagramLanguage } from '@domain/competitor-analysis/enterprise/entities/instagram-profile'

export type InstagramCharacteristic =
  | 'opening'
  | 'duration'
  | 'who-appears'
  | 'speech-or-text'
  | 'ending'

export type InstagramReadingVerdict = 'more' | 'less' | 'no-clear-difference' | 'few-posts'

export type InstagramDominantBrand = { name: string; count: number; total: number }

export type InstagramOptionComparison = {
  option: string
  videos: string[]
  best: string[]
  common: string[]
  typicalTimesNormal: number | null
  verdict: InstagramReadingVerdict
  dominantBrand: InstagramDominantBrand | null
}

export type InstagramCharacteristicComparison = {
  characteristic: InstagramCharacteristic
  best: string[]
  common: string[]
  options: InstagramOptionComparison[]
}

export type InstagramOpeningExample = {
  code: string
  link: string
  account: string | null
  firstSentence: string
}

export type InstagramOpeningRow = {
  openingType: InstagramOpeningType
  brands: string[]
  creators: string[]
  companies: string[]
  byBrand: { competitorId: string; name: string; count: number }[]
  examples: InstagramOpeningExample[]
}

export type InstagramProductGroup = {
  productMoment: InstagramProductMoment
  videos: string[]
  accounts: number
  typicalTimesNormal: number | null
  comparableVideos: number
  commentsPerThousandViews: number | null
  measuredCommentVideos: number
  toolComments: { count: number; read: number; share: number | null }
}

export type InstagramLanguageRow = {
  kind: 'format' | 'tone' | 'video-kind' | 'who-appears'
  option: string
  count: number
  total: number
  example: { code: string; link: string }
}

export type InstagramLanguageSummary = {
  language: InstagramLanguage.PORTUGUESE | InstagramLanguage.ENGLISH
  readPosts: number
  watchedVideos: number
  brandPosts: number
  rows: InstagramLanguageRow[]
}

export type InstagramSubjectMissing =
  | 'mentions'
  | 'sources'
  | 'offer-too-large'
  | 'offer-not-measured'

export type InstagramSubjectGap = {
  subject: string
  mentions: number
  sources: { kind: 'page' | 'post'; reference: string; mentions: number }[]
  offer: string[]
  handledBy: string[]
  typicalTimesNormal: number | null
  missing: InstagramSubjectMissing[]
}

export type InstagramCrowdedItem = {
  kind: 'subject' | 'opening'
  name: string
  brands: string[]
  videos: string[]
  typicalTimesNormal: number
}

export type InstagramCrowdedCoverage = {
  comparableVideos: number
  withSubject: number
  withOpening: number
  undecided: number
}

export type InstagramComparisons = {
  collectionId: ID
  readAt: Date | null
  bestAgainstCommon: {
    watchedBrandVideos: number
    comparableBrandVideos: number
    best: string[]
    common: string[]
    characteristics: InstagramCharacteristicComparison[]
  }
  openings: { rows: InstagramOpeningRow[]; unclassifiedVideos: number }
  product: { groups: InstagramProductGroup[]; unclassifiedVideos: number }
  languages: InstagramLanguageSummary[]
  subjects: {
    names: string[]
    libraryPosts: number
    classifiedPosts: number
    gaps: InstagramSubjectGap[]
    closest: InstagramSubjectGap[]
    crowded: InstagramCrowdedItem[]
    crowdedCoverage: InstagramCrowdedCoverage
  }
}
