import type { YoutubeResearchDocument } from '@domain/competitor-analysis'
import {
  readAccentPhrases,
  readAccents,
  readCommentsWithoutQuote,
  readCreatorTexts,
  readReportTexts,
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
  const texts = readReportTexts()
  const creators = readCreators(source, accents, readCreatorTexts())
  const suggestions = readSuggestions(source)

  const research: YoutubeResearchDocument = {
    collectedAt: COLLECTED_AT,
    sample: {
      ...readSample(source),
      suggestionQueries: suggestions.length,
      creatorsEvaluated: creators.filter((creator) => creator.fit !== null).length,
    },
    lead: texts.lead,
    conclusions: texts.conclusions,
    recommendation: texts.recommendation,
    notes: texts.notes,
    competitors: readCompetitors(source, texts),
    videos: readVideos(source, accents, {
      curatedSummaries: readVideoSummaries(),
      corrections: readVideoCorrections(),
    }),
    creators,
    outreach: texts.outreach,
    videoTypes: readVideoTypes(source),
    searches: readSearches(source),
    suggestions,
    statements: readStatements(source, accents),
    comments: readComments(source, accents, readCommentsWithoutQuote()),
    gaps: texts.gaps,
  }
  const chapters = readChapters()

  source.close()

  return chapters ? { ...research, chapters } : research
}
