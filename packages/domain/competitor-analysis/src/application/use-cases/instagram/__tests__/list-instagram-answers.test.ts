import { beforeEach, describe, expect, it } from 'vitest'
import {
  makeInstagramAnswer,
  makeInstagramSources,
} from '@domain/competitor-analysis/application/__tests__/factories/instagram-answer'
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
import { InMemoryProjectRepository } from '@domain/competitor-analysis/application/__tests__/repositories/project'
import { ListInstagramAnswersUseCase } from '@domain/competitor-analysis/application/use-cases/instagram/list-instagram-answers/list-instagram-answers'
import { InstagramCollection } from '@domain/competitor-analysis/enterprise/entities/instagram-collection'
import { Project } from '@domain/projects'

const CODE = 'DRab1cD2efG'
const LINK = `https://www.instagram.com/reel/${CODE}/`

describe('ListInstagramAnswersUseCase', () => {
  let answerRepository: InMemoryInstagramAnswerRepository
  let project: Project
  let collection: InstagramCollection
  let sut: ListInstagramAnswersUseCase

  const list = () =>
    sut.execute({
      projectId: project.id.toValue(),
      collectionId: collection.id.toValue(),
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
        post: makeInstagramPost({
          collectionId: collection.id,
          code: CODE,
          link: LINK,
        }),
        topics: [],
      },
    ]
    sut = new ListInstagramAnswersUseCase({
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

  it('lists nothing while no question has an answer', async () => {
    const { answers } = await list()

    expect(answers).toEqual([])
  })

  it('gives each count its numbers and each comment the link of its post', async () => {
    answerRepository.answers = [
      makeInstagramAnswer({
        collectionId: collection.id,
        sources: makeInstagramSources({
          comments: [{ postCode: CODE, number: 1 }],
        }),
        counts: [{ id: 'demos', group: [], total: [CODE] }],
      }),
    ]

    const { answers } = await list()

    expect(answers[0].counts).toEqual([{ id: 'demos', group: [], total: [CODE], value: 0, of: 1 }])
    expect(answers[0].sources.comments).toEqual([{ postCode: CODE, number: 1, link: LINK }])
  })
})
