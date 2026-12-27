import { beforeEach, describe, expect, it } from 'vitest'
import { makeInstagramSummary } from '@domain/competitor-analysis/application/__tests__/factories/instagram-summary'
import { makeInstagramCollection } from '@domain/competitor-analysis/application/__tests__/factories/instagram-collection'
import { makeInstagramPost } from '@domain/competitor-analysis/application/__tests__/factories/instagram-post'
import { makeProject } from '@domain/competitor-analysis/application/__tests__/factories/project'
import { InMemoryInstagramCollectionRepository } from '@domain/competitor-analysis/application/__tests__/repositories/instagram-collection'
import { InMemoryInstagramCommentReadingRepository } from '@domain/competitor-analysis/application/__tests__/repositories/instagram-comment-reading'
import { InMemoryInstagramCreatorRepository } from '@domain/competitor-analysis/application/__tests__/repositories/instagram-creator'
import { InMemoryInstagramExternalPageRepository } from '@domain/competitor-analysis/application/__tests__/repositories/instagram-external-page'
import { InMemoryInstagramPostRepository } from '@domain/competitor-analysis/application/__tests__/repositories/instagram-post'
import { InMemoryInstagramSessionRepository } from '@domain/competitor-analysis/application/__tests__/repositories/instagram-session'
import { InMemoryInstagramSummaryRepository } from '@domain/competitor-analysis/application/__tests__/repositories/instagram-summary'
import { InMemoryProjectRepository } from '@domain/competitor-analysis/application/__tests__/repositories/project'
import { GetInstagramSummaryUseCase } from '@domain/competitor-analysis/application/use-cases/instagram/get-instagram-summary'
import { InstagramCollection } from '@domain/competitor-analysis/enterprise/entities/instagram-collection'
import { Project } from '@domain/projects'

const CODE = 'DRab1cD2efG'

describe('GetInstagramSummaryUseCase', () => {
  let summaryRepository: InMemoryInstagramSummaryRepository
  let project: Project
  let collection: InstagramCollection
  let sut: GetInstagramSummaryUseCase

  const get = () =>
    sut.execute({ projectId: project.id.toValue(), collectionId: collection.id.toValue() })

  beforeEach(() => {
    const projectRepository = new InMemoryProjectRepository()
    const collectionRepository = new InMemoryInstagramCollectionRepository()
    const postRepository = new InMemoryInstagramPostRepository()

    summaryRepository = new InMemoryInstagramSummaryRepository()
    project = makeProject()
    collection = makeInstagramCollection({ projectId: project.id })
    projectRepository.items = [project]
    collectionRepository.collections = [collection]
    postRepository.states = [
      { post: makeInstagramPost({ collectionId: collection.id, code: CODE }), topics: [] },
    ]
    sut = new GetInstagramSummaryUseCase({
      project: projectRepository,
      instagramCollection: collectionRepository,
      instagramSummary: summaryRepository,
      instagramSession: new InMemoryInstagramSessionRepository(collectionRepository),
      instagramPost: postRepository,
      instagramCreator: new InMemoryInstagramCreatorRepository(),
      instagramExternalPage: new InMemoryInstagramExternalPageRepository(),
      instagramCommentReading: new InMemoryInstagramCommentReadingRepository(),
    })
  })

  it('returns null while there is no summary', async () => {
    expect(await get()).toEqual({ summary: null })
  })

  it('returns the posts of each finding', async () => {
    summaryRepository.summaries = [
      makeInstagramSummary({
        collectionId: collection.id,
        findings: [{ title: 'Demos lead', detail: null, postCodes: [CODE], counts: [] }],
      }),
    ]

    const { summary } = await get()

    expect(summary?.findings[0].posts.map((post) => post.code)).toEqual([CODE])
  })
})
