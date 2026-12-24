import {
  openDatabase,
  SqliteCalendarPostRepository,
  SqliteChannelAnalysisRepository,
  SqliteCompetitorRepository,
  SqliteDocumentRepository,
  SqlitePostImageRepository,
  SqliteProjectRepository,
  SqliteSearchSnapshotRepository,
  SqliteSeoRoundRepository,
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
export const searchSnapshotRepository = new SqliteSearchSnapshotRepository(database)
