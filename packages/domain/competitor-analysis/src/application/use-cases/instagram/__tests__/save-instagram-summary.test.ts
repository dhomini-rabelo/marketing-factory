import { beforeEach, describe, expect, it } from 'vitest'
import { makeInstagramAnswer } from '@domain/competitor-analysis/application/__tests__/factories/instagram-answer'
import { makeInstagramSummary } from '@domain/competitor-analysis/application/__tests__/factories/instagram-summary'
import { makeInstagramCollection } from '@domain/competitor-analysis/application/__tests__/factories/instagram-collection'
import { makeInstagramPost } from '@domain/competitor-analysis/application/__tests__/factories/instagram-post'
import { makeProject } from '@domain/competitor-analysis/application/__tests__/factories/project'
import { InMemoryInstagramAnswerRepository } from '@domain/competitor-analysis/application/__tests__/repositories/instagram-answer'
import { InMemoryInstagramCollectionRepository } from '@domain/competitor-analysis/application/__tests__/repositories/instagram-collection'
import { InMemoryInstagramCommentReadingRepository } from '@domain/competitor-analysis/application/__tests__/repositories/instagram-comment-reading'
import { InMemoryInstagramCreatorRepository } from '@domain/competitor-analysis/application/__tests__/repositories/instagram-creator'
import { InMemoryInstagramExternalPageRepository } from '@domain/competitor-analysis/application/__tests__/repositories/instagram-external-page'
import { InMemoryInstagramPostRepository } from '@domain/competitor-analysis/application/__tests__/repositories/instagram-post'
import { InMemoryInstagramSessionRepository } from '@domain/competitor-analysis/application/__tests__/repositories/instagram-session'
import { InMemoryInstagramSummaryRepository } from '@domain/competitor-analysis/application/__tests__/repositories/instagram-summary'
import { InMemoryProjectRepository } from '@domain/competitor-analysis/application/__tests__/repositories/project'
import {
  InstagramSummaryDelivery,
  SaveInstagramSummaryUseCase,
} from '@domain/competitor-analysis/application/use-cases/instagram/save-instagram-summary'
import { InstagramCollection } from '@domain/competitor-analysis/enterprise/entities/instagram-collection'
import { FieldsValidationError, Project } from '@domain/projects'

const CODE = 'DRab1cD2efG'

describe('SaveInstagramSummaryUseCase', () => {
  let answerRepository: InMemoryInstagramAnswerRepository
  let summaryRepository: InMemoryInstagramSummaryRepository
  let project: Project
  let collection: InstagramCollection
  let sut: SaveInstagramSummaryUseCase

  const save = (overrides: Partial<InstagramSummaryDelivery> = {}) => {
    const {
      collectionId: _collectionId,
      updatedAt: _updatedAt,
      ...delivery
    } = makeInstagramSummary({
      questionIds: ['1.2'],
      findings: [{ title: 'Demos lead', detail: null, postCodes: [CODE], counts: [] }],
    })

    answerRepository.answers = [makeInstagramAnswer({ collectionId: collection.id })]

    return sut.execute({
      projectId: project.id.toValue(),
      collectionId: collection.id.toValue(),
      delivery: { ...delivery, ...overrides },
    })
  }

  beforeEach(() => {
    const projectRepository = new InMemoryProjectRepository()
    const collectionRepository = new InMemoryInstagramCollectionRepository()
    const postRepository = new InMemoryInstagramPostRepository()

    answerRepository = new InMemoryInstagramAnswerRepository()
    summaryRepository = new InMemoryInstagramSummaryRepository()
    project = makeProject()
    collection = makeInstagramCollection({ projectId: project.id })
    projectRepository.items = [project]
    collectionRepository.collections = [collection]
    postRepository.states = [
      { post: makeInstagramPost({ collectionId: collection.id, code: CODE }), topics: [] },
    ]
    sut = new SaveInstagramSummaryUseCase({
      project: projectRepository,
      instagramCollection: collectionRepository,
      instagramAnswer: answerRepository,
      instagramSummary: summaryRepository,
      instagramSession: new InMemoryInstagramSessionRepository(collectionRepository),
      instagramPost: postRepository,
      instagramCreator: new InMemoryInstagramCreatorRepository(),
      instagramExternalPage: new InMemoryInstagramExternalPageRepository(),
      instagramCommentReading: new InMemoryInstagramCommentReadingRepository(),
    })
  })

  it('creates the summary and then replaces it', async () => {
    const created = await save()
    const replaced = await save({ title: 'Another title' })

    expect([created.wasCreated, replaced.wasCreated]).toEqual([true, false])
    expect(summaryRepository.summaries.map((summary) => summary.title)).toEqual(['Another title'])
  })

  it('refuses a question without a conclusion', async () => {
    await expect(save({ questionIds: ['1.3'] })).rejects.toBeInstanceOf(FieldsValidationError)
    expect(summaryRepository.summaries).toEqual([])
  })

  it('counts once a question and a post code that are sent twice', async () => {
    await save({
      questionIds: ['1.2', '1.2'],
      findings: [{ title: 'Demos lead', detail: null, postCodes: [CODE, CODE], counts: [] }],
    })

    expect(summaryRepository.summaries[0]).toMatchObject({
      questionIds: ['1.2'],
      findings: [{ postCodes: [CODE] }],
    })
  })
})
