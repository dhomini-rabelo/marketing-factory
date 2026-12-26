import { DangerErrors, DomainError, ID, createID } from '@domain/base'
import type { CompetitorAnalysisRepos } from '@domain/competitor-analysis/application/types/repositories'
import { InstagramCollection } from '@domain/competitor-analysis/enterprise/entities/instagram-collection'

export const LATEST_INSTAGRAM_COLLECTION = 'latest'

export async function resolveInstagramCollection(
  repos: Pick<CompetitorAnalysisRepos, 'instagramCollection'>,
  input: { projectId: ID; collectionId: string },
): Promise<InstagramCollection> {
  const collectionId =
    input.collectionId === LATEST_INSTAGRAM_COLLECTION ? undefined : createID(input.collectionId)
  const collection = await repos.instagramCollection.findCollection({
    projectId: input.projectId,
    collectionId,
  })

  if (!collection) {
    throw new DomainError({
      code: 'INSTAGRAM_COLLECTION_NOT_FOUND',
      errorType: DangerErrors.NOT_FOUND,
    })
  }

  return collection
}
