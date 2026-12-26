import { YoutubeCollectionDocument } from '@domain/competitor-analysis/enterprise/entities/youtube-collection'

export function makeYoutubeCollection(
  overrides: Partial<YoutubeCollectionDocument> = {},
): YoutubeCollectionDocument {
  return {
    collectedAt: '2026-12-20',
    status: 'complete',
    stopReason: null,
    folder: 'docs/pesquisa-youtube/coletas/padaria-1/2026-12-20',
    competitors: [
      { name: 'Pão Trigal', channelUrl: 'https://www.youtube.com/@paotrigal', videos: 12 },
      { name: 'Forno da Vila', channelUrl: null, videos: 0 },
    ],
    counts: { searches: 7, videos: 40, transcripts: 18, channels: 5, commentedVideos: 6 },
    ...overrides,
  }
}
