import { beforeEach, describe, expect, it } from 'vitest'
import { makeInstagramCollection } from '@domain/competitor-analysis/application/__tests__/factories/instagram-collection'
import {
  makeInstagramAnswer,
  makeInstagramSources,
} from '@domain/competitor-analysis/application/__tests__/factories/instagram-answer'
import { makeInstagramPost } from '@domain/competitor-analysis/application/__tests__/factories/instagram-post'
import { makeProject } from '@domain/competitor-analysis/application/__tests__/factories/project'
import { InMemoryInstagramAnswerRepository } from '@domain/competitor-analysis/application/__tests__/repositories/instagram-answer'
import { InMemoryInstagramCollectionRepository } from '@domain/competitor-analysis/application/__tests__/repositories/instagram-collection'
import { InMemoryInstagramCommentReadingRepository } from '@domain/competitor-analysis/application/__tests__/repositories/instagram-comment-reading'
import { InMemoryInstagramCreatorRepository } from '@domain/competitor-analysis/application/__tests__/repositories/instagram-creator'
import { InMemoryInstagramExternalPageRepository } from '@domain/competitor-analysis/application/__tests__/repositories/instagram-external-page'
import { InMemoryInstagramPostRepository } from '@domain/competitor-analysis/application/__tests__/repositories/instagram-post'
import { InMemoryInstagramSessionRepository } from '@domain/competitor-analysis/application/__tests__/repositories/instagram-session'
import { InMemoryProjectRepository } from '@domain/competitor-analysis/application/__tests__/repositories/project'
import { InstagramAnswerAlreadySavedError } from '@domain/competitor-analysis/application/errors/instagram-answer-already-saved-error'
import type { InstagramAnswerDelivery } from '@domain/competitor-analysis/application/use-cases/instagram/save-instagram-answer/instagram-answer-delivery'
import { SaveInstagramAnswerUseCase } from '@domain/competitor-analysis/application/use-cases/instagram/save-instagram-answer/save-instagram-answer'
import { InstagramAnswerState } from '@domain/competitor-analysis/enterprise/entities/instagram-answer'
import { InstagramCollection } from '@domain/competitor-analysis/enterprise/entities/instagram-collection'
import { FieldsValidationError, Project } from '@domain/projects'

const CODE = 'DRab1cD2efG'

const delivery = (overrides: Partial<InstagramAnswerDelivery> = {}): InstagramAnswerDelivery => {
  const {
    collectionId: _collectionId,
    questionId: _questionId,
    updatedAt: _updatedAt,
    ...answer
  } = makeInstagramAnswer({ sources: makeInstagramSources({ posts: [CODE] }) })

  return { ...answer, ...overrides }
}

const unanswered = () =>
  delivery({
    state: InstagramAnswerState.UNANSWERED,
    answers: [],
    certainty: null,
    sources: makeInstagramSources(),
    unanswered: [{ item: 'Which length works', reason: 'No video was read', step: 2 }],
  })

describe('SaveInstagramAnswerUseCase', () => {
  let answerRepository: InMemoryInstagramAnswerRepository
  let project: Project
  let collection: InstagramCollection
  let sut: SaveInstagramAnswerUseCase

  const save = (body: InstagramAnswerDelivery, questionId = '1.2') =>
    sut.execute({
      projectId: project.id.toValue(),
      collectionId: collection.id.toValue(),
      questionId,
      delivery: body,
    })

  beforeEach(() => {
    const projectRepository = new InMemoryProjectRepository()
    const collectionRepository = new InMemoryInstagramCollectionRepository()
    const postRepository = new InMemoryInstagramPostRepository()

    answerRepository = new InMemoryInstagramAnswerRepository()
    project = makeProject()
    collection = makeInstagramCollection({ projectId: project.id })
    projectRepository.items = [project]
    collectionRepository.collections = [collection]
    postRepository.states = [
      {
        post: makeInstagramPost({ collectionId: collection.id, code: CODE }),
        topics: [],
      },
    ]
    sut = new SaveInstagramAnswerUseCase({
      project: projectRepository,
      instagramCollection: collectionRepository,
      instagramAnswer: answerRepository,
      instagramSession: new InMemoryInstagramSessionRepository(collectionRepository),
      instagramPost: postRepository,
      instagramCreator: new InMemoryInstagramCreatorRepository(),
      instagramExternalPage: new InMemoryInstagramExternalPageRepository(),
      instagramCommentReading: new InMemoryInstagramCommentReadingRepository(),
    })
  })

  it('creates the answer and resolves its sources', async () => {
    const { answer, wasCreated } = await save(delivery())

    expect(wasCreated).toBe(true)
    expect(answer.sources.posts.map((post) => post.code)).toEqual([CODE])
    expect(answerRepository.answers).toHaveLength(1)
  })

  it('replaces the answer already saved for the question', async () => {
    await save(delivery())

    const { wasCreated } = await save(delivery({ state: InstagramAnswerState.PARTIAL }))

    expect(wasCreated).toBe(false)
    expect(answerRepository.answers.map((answer) => answer.state)).toEqual(['partial'])
  })

  it('does not let an unanswered reading erase a conclusion', async () => {
    await save(delivery())

    await expect(save(unanswered())).rejects.toBeInstanceOf(InstagramAnswerAlreadySavedError)
    expect(answerRepository.answers[0].state).toBe('answered')
  })

  it('accepts a conclusion over an unanswered question', async () => {
    await save(unanswered())

    const { answer } = await save(delivery())

    expect(answer.state).toBe('answered')
  })

  it('counts once a post code that is sent twice', async () => {
    const twice = [CODE, CODE]

    const { answer } = await save(
      delivery({
        sources: makeInstagramSources({ posts: twice }),
        patterns: [{ title: 'Demo first', detail: null, postCodes: twice, countId: null }],
        visuals: [{ kind: 'videos', title: 'Examples', note: null, postCodes: twice }],
      }),
    )

    expect(answer.sources.posts.map((post) => post.code)).toEqual([CODE])
    expect(answerRepository.answers[0]).toMatchObject({
      sources: { posts: [CODE] },
      patterns: [{ postCodes: [CODE] }],
      visuals: [{ postCodes: [CODE] }],
    })
  })

  it('saves nothing when a source is not in the collection', async () => {
    const sources = makeInstagramSources({ posts: ['DRzz9zZ9zzZ'] })

    await expect(save(delivery({ sources }))).rejects.toBeInstanceOf(FieldsValidationError)
    expect(answerRepository.answers).toEqual([])
  })
})
