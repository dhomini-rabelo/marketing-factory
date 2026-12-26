export type YoutubeCollectionStatus = 'complete' | 'partial' | 'blocked'

export type YoutubeCollection = {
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
