import { join } from 'node:path'
import type { YoutubeResearchDocument } from '@domain/competitor-analysis'
import { createBrandBook } from './brand-book'
import {
  readAccentPhrases,
  readAccents,
  readCommentsWithoutQuote,
  readCreatorTexts,
  readVideoCorrections,
  readVideoSummaries,
} from './curated-data'
import { readProjectSettings } from './project-settings'
import { readChapters } from './read-chapters'
import { readCompetitors } from './read-competitors'
import { readCreators } from './read-creators'
import { readComments, readStatements } from './read-discussion'
import { readSearches, readSuggestions, readVideoTypes } from './read-market'
import { readTopicReadings } from './read-topic-readings'
import { readTopics } from './read-topics'
import { readVideos } from './read-videos'
import { ResearchSource } from './research-source'
import { createAccentRestorer } from './restore-accents'

function readCollectedAt(source: ResearchSource) {
  const [{ day }] = source.rows<{ day: string | null }>('SELECT max(date(em)) AS day FROM requisicoes')

  if (!day) {
    throw new Error('Banco da coleta sem nenhum pedido registrado')
  }

  return day
}

function previousYear(day: string) {
  return String(Number(day.slice(0, 4)) - 1)
}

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

export function buildResearchDocument(
  databasePath: string,
  collectionDirectory: string,
): YoutubeResearchDocument {
  const settings = readProjectSettings(collectionDirectory)
  const brands = createBrandBook(settings)
  const accents = createAccentRestorer(readAccents(collectionDirectory), readAccentPhrases(collectionDirectory))
  const source = new ResearchSource(databasePath)
  const collectedAt = readCollectedAt(source)
  const suggestions = readSuggestions(source)
  const curatedSummaries = readVideoSummaries(collectionDirectory)
  const chaptersDirectory = join(collectionDirectory, 'chapters')
  const topics = readTopics(source, accents, {
    referenceDay: collectedAt,
    curatedSummaries,
    readings: readTopicReadings(chaptersDirectory),
  })

  const research: YoutubeResearchDocument = {
    collectedAt,
    homeMarket: settings.homeMarket,
    sample: {
      ...readSample(source),
      suggestionQueries: suggestions.length,
    },
    competitors: readCompetitors(source, settings.competitors),
    videos: readVideos(source, accents, {
      curatedSummaries,
      corrections: readVideoCorrections(collectionDirectory),
      brands,
    }),
    creators: readCreators(source, accents, {
      curatedTexts: readCreatorTexts(collectionDirectory),
      brands,
    }),
    videoTypes: readVideoTypes(source, previousYear(collectedAt)),
    searches: readSearches(source, brands),
    suggestions,
    statements: readStatements(source, accents, brands),
    comments: readComments(source, accents, {
      withoutQuote: readCommentsWithoutQuote(collectionDirectory),
      brands,
    }),
    chapters: readChapters(chaptersDirectory),
    ...(topics && { topics }),
  }

  source.close()

  return research
}
