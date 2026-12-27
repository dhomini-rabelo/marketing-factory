import { ID } from '@domain/base'
import type { CompetitorAnalysisRepos } from '@domain/competitor-analysis/application/types/repositories'
import type { InstagramCollectionMaterial } from '@domain/competitor-analysis/application/validation/instagram-sources'

export type InstagramMaterialRepos = Pick<
  CompetitorAnalysisRepos,
  | 'instagramSession'
  | 'instagramPost'
  | 'instagramCreator'
  | 'instagramExternalPage'
  | 'instagramCommentReading'
>

export async function loadInstagramMaterial(
  repos: InstagramMaterialRepos,
  collectionId: ID,
): Promise<InstagramCollectionMaterial> {
  const [states, profiles, creators, pages, commentReadings] = await Promise.all([
    repos.instagramPost.listPosts(collectionId),
    repos.instagramSession.listProfiles(collectionId),
    repos.instagramCreator.list(collectionId),
    repos.instagramExternalPage.list(collectionId),
    repos.instagramCommentReading.list(collectionId),
  ])

  return {
    posts: states.map((state) => state.post),
    profiles,
    creators,
    pages,
    commentReadings,
  }
}
