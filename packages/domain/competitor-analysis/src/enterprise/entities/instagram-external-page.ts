import { ID } from '@domain/base'

export enum InstagramExternalPageKind {
  BRAND_SITE = 'brand-site',
  REVIEW = 'review',
  CONVERSATION = 'conversation',
  STUDY = 'study',
  NEWS = 'news',
  OFFICIAL_RULE = 'official-rule',
  CREATOR_LIST = 'creator-list',
  OTHER = 'other',
}

export enum InstagramExternalExcerptKind {
  QUOTE = 'quote',
  PARAPHRASE = 'paraphrase',
}

export enum InstagramExternalMarket {
  BRAZIL = 'brazil',
  ABROAD = 'abroad',
  BOTH = 'both',
}

export enum InstagramSheetField {
  SITE = 'site',
  PRICE = 'price',
  FREE_PLAN = 'free-plan',
  DECLARED_USE = 'declared-use',
  CHROME_EXTENSION = 'chrome-extension',
  APP_STORE = 'app-store',
  TRUSTPILOT = 'trustpilot',
  COMMISSION = 'commission',
  CREATOR_PAY = 'creator-pay',
}

export interface InstagramExternalFactBrand {
  competitorId: string
  fields: InstagramSheetField[]
}

export interface InstagramExternalFact {
  id: string
  statement: string
  excerpt: string
  excerptKind: InstagramExternalExcerptKind
  figure: string | null
  sample: string | null
  publishedAt: string | null
  market: InstagramExternalMarket | null
  isSelfDeclared: boolean | null
  questionIds: string[]
  brand: InstagramExternalFactBrand | null
  subject: string | null
  subjectMentions: number | null
}

export interface InstagramExternalPage {
  collectionId: ID
  url: string
  readAt: Date
  kind: InstagramExternalPageKind
  publisher: string | null
  unavailableReason: string | null
  facts: InstagramExternalFact[]
  notMeasured: Record<string, string>
}
