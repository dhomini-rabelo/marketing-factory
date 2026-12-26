import {
  openDatabase,
  SqliteCalendarPostRepository,
  SqliteChannelAnalysisRepository,
  SqliteCompetitorRepository,
  SqliteDocumentRepository,
  SqliteLinkedinAnalysisRepository,
  SqliteLinkedinCompetitorRepository,
  SqliteMarketResearchRepository,
  SqlitePostImageRepository,
  SqliteProjectRepository,
  SqliteSearchSnapshotRepository,
  SqliteSeoRoundRepository,
  SqliteTiktokRoundRepository,
  SqliteXRoundRepository,
  SqliteYoutubeCollectionRepository,
  SqliteYoutubeResearchRepository,
} from '@infra/db'
import { readEnv } from '@infra/http/config/env'

export const database = openDatabase(readEnv().databasePath)
export const projectRepository = new SqliteProjectRepository(database)
export const documentRepository = new SqliteDocumentRepository(database)
export const calendarPostRepository = new SqliteCalendarPostRepository(database)
export const postImageRepository = new SqlitePostImageRepository(database)
export const channelAnalysisRepository = new SqliteChannelAnalysisRepository(database)
export const competitorRepository = new SqliteCompetitorRepository(database)
export const seoRoundRepository = new SqliteSeoRoundRepository(database)
export const tiktokRoundRepository = new SqliteTiktokRoundRepository(database)
export const linkedinCompetitorRepository = new SqliteLinkedinCompetitorRepository(database)
export const linkedinAnalysisRepository = new SqliteLinkedinAnalysisRepository(database)
export const searchSnapshotRepository = new SqliteSearchSnapshotRepository(database)
export const marketResearchRepository = new SqliteMarketResearchRepository(database)
export const youtubeCollectionRepository = new SqliteYoutubeCollectionRepository(database)
export const youtubeResearchRepository = new SqliteYoutubeResearchRepository(database)
export const xRoundRepository = new SqliteXRoundRepository(database)
