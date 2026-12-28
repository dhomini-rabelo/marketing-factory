import { Entity, ID } from '@domain/base'

export enum ResearchName {
  YOUTUBE = 'youtube',
  REDDIT = 'reddit',
  X = 'x',
  INSTAGRAM = 'instagram',
  LINKEDIN = 'linkedin',
  TIKTOK = 'tiktok',
}

export enum ResearchMaterialKind {
  TRANSCRIPT = 'transcript',
  COMMENTS = 'comments',
  READING = 'reading',
  VIDEO = 'video',
  CHANNEL = 'channel',
  POST = 'post',
  AD = 'ad',
  CREATOR = 'creator',
  SEARCH = 'search',
  PAGE = 'page',
}

export type ResearchTranscript = {
  language: string | null
  origin: string | null
  segments: { startSeconds: number; text: string }[]
}

export type ResearchComments = {
  comments: {
    position: number
    text: string
    likes: number | null
    isReply: boolean
    isFromChannelOwner: boolean
    publishedAt: string | null
  }[]
}

export type ResearchDetails = {
  details: { label: string; value: string | number | boolean | null }[]
}

export type ResearchMaterialData = ResearchTranscript | ResearchComments | ResearchDetails

export interface ResearchMaterialProps {
  projectId: ID
  research: ResearchName
  kind: ResearchMaterialKind
  itemKey: string
  title: string | null
  link: string | null
  collectedAt: string | null
  data: ResearchMaterialData
}

export class ResearchMaterial extends Entity<ResearchMaterialProps> {
  static create(props: ResearchMaterialProps) {
    return new ResearchMaterial(props)
  }

  static reference(id: ID, props: ResearchMaterialProps) {
    return new ResearchMaterial(props, id)
  }
}

export type ResearchMaterialItem = Omit<ResearchMaterialProps, 'projectId' | 'research'>

export type ResearchMaterialSummary = Omit<ResearchMaterialProps, 'data'> & { id: ID }
