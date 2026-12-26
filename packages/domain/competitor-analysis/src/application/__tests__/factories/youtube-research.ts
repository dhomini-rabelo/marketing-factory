import type { YoutubeResearchDocument } from '@domain/competitor-analysis/enterprise/entities/youtube-research'
import { makeYoutubeResearchChapters } from './youtube-research-chapters'

export function makeYoutubeResearchDocument(
  overrides: Partial<YoutubeResearchDocument> = {},
): YoutubeResearchDocument {
  return {
    collectedAt: '2026-12-24',
    homeMarket: { name: 'Brasil', language: 'pt-BR', currency: 'BRL' },
    sample: {
      searches: 1,
      suggestionQueries: 0,
      videosRead: 1,
      videosOnTopic: 1,
      videosWithTranscript: 0,
      officialVideos: 0,
      commentsAnalyzed: 0,
      commentedVideos: 0,
    },
    competitors: [],
    videos: [],
    creators: [],
    videoTypes: [],
    searches: [],
    suggestions: [],
    statements: [],
    comments: [],
    chapters: makeYoutubeResearchChapters(),
    ...overrides,
  }
}
