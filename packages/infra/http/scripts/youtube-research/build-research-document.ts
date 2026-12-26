import type { YoutubeResearchDocument } from '@domain/competitor-analysis'
import {
  readAccentPhrases,
  readAccents,
  readCommentsWithoutQuote,
  readCreatorTexts,
  readHomeMarket,
  readVideoCorrections,
  readVideoSummaries,
} from './curated-data'
import { readChapters } from './read-chapters'
import { readCompetitors } from './read-competitors'
import { readCreators } from './read-creators'
import { readComments, readStatements } from './read-discussion'
import { readSearches, readSuggestions, readVideoTypes } from './read-market'
import { readVideos } from './read-videos'
import { ResearchSource } from './research-source'
import { createAccentRestorer } from './restore-accents'

const COLLECTED_AT = '2026-12-24'

function readSample(source: ResearchSource) {
  return {
    searches: source.count('SELECT count(*) FROM buscas'),
    videosRead: source.count('SELECT count(*) FROM class_videos'),
    videosOnTopic: source.count('SELECT count(*) FROM v_r_base'),
    videosWithTranscript: source.count(`SELECT count(*) FROM class_videos WHERE base = 'transcricao'`),
    officialVideos: source.count('SELECT count(*) FROM v_r_oficiais_videos'),
    commentsAnalyzed: source.count('SELECT count(*) FROM v_r_comentarios_base'),
    commentedVideos: source.count('SELECT count(DISTINCT video_id) FROM v_r_comentarios_base'),
  }
}

export function buildResearchDocument(databasePath: string): YoutubeResearchDocument {
  const source = new ResearchSource(databasePath)
  const accents = createAccentRestorer(readAccents(), readAccentPhrases())
  const suggestions = readSuggestions(source)

  const research: YoutubeResearchDocument = {
    collectedAt: COLLECTED_AT,
    homeMarket: readHomeMarket(),
    sample: {
      ...readSample(source),
      suggestionQueries: suggestions.length,
    },
    competitors: readCompetitors(source),
    videos: readVideos(source, accents, {
      curatedSummaries: readVideoSummaries(),
      corrections: readVideoCorrections(),
    }),
    creators: readCreators(source, accents, readCreatorTexts()),
    videoTypes: readVideoTypes(source),
    searches: readSearches(source),
    suggestions,
    statements: readStatements(source, accents),
    comments: readComments(source, accents, readCommentsWithoutQuote()),
    chapters: readChapters(),
  }

  source.close()

  return research
}
