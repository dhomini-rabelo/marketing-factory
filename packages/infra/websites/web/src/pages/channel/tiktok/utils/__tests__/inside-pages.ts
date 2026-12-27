import type { TiktokInsideVideo, TiktokPagesStudy } from '@/api/models/tiktok-round-data'
import {
  makeTiktokInsideVideo,
  makeTiktokPages,
  makeTiktokPost,
  makeTiktokSavedPage,
  makeVideoId,
} from '@/pages/channel/tiktok/__tests__/tiktok-round-factory'

export function makeInsideVideoId(sequence: number): string {
  return makeVideoId('2026-12-01T12:00:00Z', sequence)
}

export function makeInsidePages(videos: Partial<TiktokInsideVideo>[]): TiktokPagesStudy {
  const insideVideos = videos.map((video, index) =>
    makeTiktokInsideVideo({ videoId: makeInsideVideoId(index + 1), ...video }),
  )
  const videoIds = [...new Set(insideVideos.map((inside) => inside.videoId))]
  const items = [...new Set(insideVideos.map((inside) => inside.item))]

  return makeTiktokPages({
    pages: items.map((item) => makeTiktokSavedPage({ item })),
    posts: videoIds.map((videoId, index) => makeTiktokPost({ videoId, account: `creator${index + 1}` })),
    insideVideos,
  })
}
