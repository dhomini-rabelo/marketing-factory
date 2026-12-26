import { Entity, ID } from '@domain/base'

export const YOUTUBE_COLLECTION_STATUSES = ['complete', 'partial', 'blocked'] as const

export type YoutubeCollectionStatus = (typeof YOUTUBE_COLLECTION_STATUSES)[number]

export type YoutubeCollectionDocument = {
  collectedAt: string
  status: YoutubeCollectionStatus
  stopReason: string | null
  folder: string
  competitors: { name: string; channelUrl: string | null; videos: number }[]
  counts: {
    searches: number
    videos: number
    transcripts: number
    channels: number
    commentedVideos: number
  }
}

export interface YoutubeCollectionProps {
  projectId: ID
  document: YoutubeCollectionDocument
}

export class YoutubeCollection extends Entity<YoutubeCollectionProps> {
  static create(props: YoutubeCollectionProps) {
    return new YoutubeCollection(props)
  }

  static reference(id: ID, props: YoutubeCollectionProps) {
    return new YoutubeCollection(props, id)
  }
}
