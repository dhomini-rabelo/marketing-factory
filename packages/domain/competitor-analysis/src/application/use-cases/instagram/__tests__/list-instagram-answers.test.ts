import { beforeEach, describe, expect, it } from 'vitest'
import {
  makeInstagramAnswer,
  makeInstagramSources,
} from '@domain/competitor-analysis/application/__tests__/factories/instagram-answer'
import { makeInstagramCollection } from '@domain/competitor-analysis/application/__tests__/factories/instagram-collection'
import { makeInstagramPost } from '@domain/competitor-analysis/application/__tests__/factories/instagram-post'
import { makeInstagramProfile } from '@domain/competitor-analysis/application/__tests__/factories/instagram-profile'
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
    const sessionRepository = new InMemoryInstagramSessionRepository(collectionRepository)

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
    sessionRepository.profiles = [
      makeInstagramProfile({ collectionId: collection.id, handle: 'fathom.video', followers: 1200 }),
    ]
    sut = new ListInstagramAnswersUseCase({
      project: projectRepository,
      instagramCollection: collectionRepository,
      instagramAnswer: answerRepository,
      instagramSession: sessionRepository,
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

  it('returns as a source what only a visual cites', async () => {
    answerRepository.answers = [
      makeInstagramAnswer({
        collectionId: collection.id,
        sources: makeInstagramSources(),
        visuals: [
          {
            kind: 'table',
            title: 'Who posts',
            note: null,
            columns: [{ label: 'Who', width: null }],
            rows: [
              { id: 'post', cells: ['Video'], source: { post: CODE } },
              { id: 'creator', cells: ['Creator'], source: { creator: 'mpaige13' } },
              { id: 'profile', cells: ['Profile'], source: { profile: 'fathom.video' } },
            ],
          },
        ],
      }),
    ]

    const { answers } = await list()

    expect(answers[0].sources.posts).toEqual([{ code: CODE, link: LINK, account: expect.anything() }])
    expect(answers[0].sources.creators).toEqual([
      { handle: 'mpaige13', link: 'https://www.instagram.com/mpaige13/' },
    ])
    expect(answers[0].sources.profiles.map((profile) => profile.handle)).toEqual(['fathom.video'])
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
