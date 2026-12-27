import { ID } from '@domain/base'
import type { CompetitorAnalysisRepos } from '@domain/competitor-analysis/application/types/repositories'
import {
  InstagramCollectionUsage,
  checkInstagramCollection,
} from '@domain/competitor-analysis/application/use-cases/instagram/get-instagram-collection/check-instagram-collection'

export async function loadInstagramCollectionUsage(
  repos: Pick<CompetitorAnalysisRepos, 'instagramSession' | 'instagramAnswer'>,
  collectionId: ID,
): Promise<InstagramCollectionUsage> {
  return checkInstagramCollection({
    sessions: await repos.instagramSession.listSessions(collectionId),
    pages: await repos.instagramSession.listPages(collectionId),
    answers: await repos.instagramAnswer.list(collectionId),
  })
}
