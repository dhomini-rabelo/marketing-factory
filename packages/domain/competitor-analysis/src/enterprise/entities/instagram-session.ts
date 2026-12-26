import { ID } from '@domain/base'

export enum InstagramPlace {
  INSTAGRAM = 'instagram',
  EXTERNAL = 'external',
}

export enum InstagramRecordType {
  HASHTAG = 'hashtag',
  PROFILE = 'profile',
  LINK = 'link',
}

export interface InstagramMissingPart {
  part: string
  reason: string
}

export interface InstagramUnmeasuredItem {
  item: string
  reason: string
}

export interface InstagramSession {
  collectionId: ID
  step: number
  number: number
  readAt: Date
  latestReadAt: Date
  notice: string | null
  missing: InstagramMissingPart[]
  notMeasured: InstagramUnmeasuredItem[]
  recordCount: number
}

export interface InstagramSessionPage {
  collectionId: ID
  step: number
  sessionNumber: number
  number: number
  url: string
  place: InstagramPlace
}
