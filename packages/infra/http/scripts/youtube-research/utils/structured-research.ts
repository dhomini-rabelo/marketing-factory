export type StructuredResearch = {
  videos: { id: string }[]
  competitors: { videos: { id: string }[] }[]
  topics?: { videos: { id: string }[] }
  creators: { channelId: string }[]
  comments: { videoId: string; quote: string | null }[]
}

export function documentedVideoIds(research: StructuredResearch) {
  const videos = [
    ...research.videos,
    ...research.competitors.flatMap((competitor) => competitor.videos),
    ...(research.topics?.videos ?? []),
  ]

  return new Set(videos.map((video) => video.id))
}
