import { beforeEach, describe, expect, it } from 'vitest'
import { makeCompetitor } from '@domain/competitor-analysis/application/__tests__/factories/competitor'
import { makeInstagramCollection } from '@domain/competitor-analysis/application/__tests__/factories/instagram-collection'
import {
  makeInstagramComment,
  makeInstagramCommentReading,
} from '@domain/competitor-analysis/application/__tests__/factories/instagram-comment-reading'
import {
  makeInstagramExternalFact,
  makeInstagramExternalPage,
} from '@domain/competitor-analysis/application/__tests__/factories/instagram-external-page'
import {
  makeInstagramPost,
  makeInstagramPostTopic,
} from '@domain/competitor-analysis/application/__tests__/factories/instagram-post'
import { makeInstagramProfile } from '@domain/competitor-analysis/application/__tests__/factories/instagram-profile'
import { makeProject } from '@domain/competitor-analysis/application/__tests__/factories/project'
import { InMemoryCompetitorRepository } from '@domain/competitor-analysis/application/__tests__/repositories/competitor'
import { InMemoryInstagramCollectionRepository } from '@domain/competitor-analysis/application/__tests__/repositories/instagram-collection'
import { InMemoryInstagramCommentReadingRepository } from '@domain/competitor-analysis/application/__tests__/repositories/instagram-comment-reading'
import { InMemoryInstagramExternalPageRepository } from '@domain/competitor-analysis/application/__tests__/repositories/instagram-external-page'
import { InMemoryInstagramPostRepository } from '@domain/competitor-analysis/application/__tests__/repositories/instagram-post'
import { InMemoryInstagramSessionRepository } from '@domain/competitor-analysis/application/__tests__/repositories/instagram-session'
import { InMemoryProjectRepository } from '@domain/competitor-analysis/application/__tests__/repositories/project'
import { GetInstagramComparisonsUseCase } from '@domain/competitor-analysis/application/use-cases/instagram/get-instagram-comparisons/get-instagram-comparisons'
import { InstagramCollection } from '@domain/competitor-analysis/enterprise/entities/instagram-collection'
import { InstagramCommentKind } from '@domain/competitor-analysis/enterprise/entities/instagram-comment-reading'
import {
  InstagramOpeningType,
  type InstagramPost,
} from '@domain/competitor-analysis/enterprise/entities/instagram-post'
import { Project } from '@domain/projects'

const HANDLE = 'fathom.video'
const SUBJECT = 'ata em português no celular'
const PAGE_URL = 'https://example.com/survey'

describe('GetInstagramComparisonsUseCase', () => {
  let projectRepository: InMemoryProjectRepository
  let competitorRepository: InMemoryCompetitorRepository
  let sessionRepository: InMemoryInstagramSessionRepository
  let postRepository: InMemoryInstagramPostRepository
  let commentRepository: InMemoryInstagramCommentReadingRepository
  let pageRepository: InMemoryInstagramExternalPageRepository
  let project: Project
  let collection: InstagramCollection
  let sut: GetInstagramComparisonsUseCase

  beforeEach(() => {
    const collectionRepository = new InMemoryInstagramCollectionRepository()
    projectRepository = new InMemoryProjectRepository()
    competitorRepository = new InMemoryCompetitorRepository()
    sessionRepository = new InMemoryInstagramSessionRepository(collectionRepository)
    postRepository = new InMemoryInstagramPostRepository()
    commentRepository = new InMemoryInstagramCommentReadingRepository()
    pageRepository = new InMemoryInstagramExternalPageRepository()
    project = makeProject()
    projectRepository.items.push(project)
    collection = makeInstagramCollection({ projectId: project.id })
    collectionRepository.collections = [collection]
    sut = new GetInstagramComparisonsUseCase({
      project: projectRepository,
      competitor: competitorRepository,
      instagramCollection: collectionRepository,
      instagramSession: sessionRepository,
      instagramPost: postRepository,
      instagramCommentReading: commentRepository,
      instagramExternalPage: pageRepository,
    })
  })

  const compare = async (
    payload: Partial<{ projectId: string; collectionId: string }> = {},
  ) => {
    const { comparisons } = await sut.execute({
      projectId: project.id.toValue(),
      collectionId: collection.id.toValue(),
      ...payload,
    })

    return comparisons
  }

  const addPost = async (overrides: Partial<InstagramPost>) => {
    const post = makeInstagramPost({ collectionId: collection.id, ...overrides })
    const topic = makeInstagramPostTopic({ collectionId: collection.id, code: post.code })

    await postRepository.savePost({ post, topics: [topic] })

    return post
  }

  it('answers empty comparisons for a collection with nothing saved', async () => {
    const comparisons = await compare()

    expect(comparisons).toMatchObject({
      collectionId: collection.id,
      readAt: null,
      bestAgainstCommon: {
        watchedBrandVideos: 0,
        comparableBrandVideos: 0,
        best: [],
        common: [],
      },
      openings: { rows: [], unclassifiedVideos: 0 },
      product: { unclassifiedVideos: 0 },
      subjects: {
        names: [],
        libraryPosts: 0,
        classifiedPosts: 0,
        gaps: [],
        closest: [],
        crowded: [],
        crowdedCoverage: { comparableVideos: 0, withSubject: 0, withOpening: 0, undecided: 0 },
      },
    })
    expect(comparisons.product.groups.flatMap(({ videos }) => videos)).toEqual([])
    expect(comparisons.languages.flatMap(({ rows }) => rows)).toEqual([])
  })

  it('compares the saved posts, comments and pages of the collection', async () => {
    const competitor = makeCompetitor({ name: 'Fathom', projectId: project.id })
    competitorRepository.items.push(competitor)
    sessionRepository.profiles.push(
      makeInstagramProfile({
        collectionId: collection.id,
        handle: HANDLE,
        competitorId: competitor.id,
      }),
    )
    const { claudeReading } = makeInstagramPost()
    const brandPost = await addPost({
      account: HANDLE,
      readAt: new Date('2026-12-26T10:00:00.000Z'),
      claudeReading: { ...claudeReading, openingType: InstagramOpeningType.QUESTION },
    })
    const creatorPost = await addPost({
      readAt: new Date('2026-12-27T10:00:00.000Z'),
      claudeReading: {
        ...claudeReading,
        openingType: InstagramOpeningType.QUESTION,
        narrowSubjects: [SUBJECT],
      },
    })
    await commentRepository.save(
      makeInstagramCommentReading({
        collectionId: collection.id,
        code: brandPost.code,
        comments: [
          makeInstagramComment({ kind: InstagramCommentKind.QUESTION, subject: SUBJECT }),
        ],
      }),
    )
    await pageRepository.save(
      makeInstagramExternalPage({
        collectionId: collection.id,
        url: PAGE_URL,
        facts: [makeInstagramExternalFact({ subject: SUBJECT, subjectMentions: 4 })],
      }),
    )

    const comparisons = await compare()

    expect(comparisons.readAt).toEqual(creatorPost.readAt)
    expect(comparisons.bestAgainstCommon.watchedBrandVideos).toBe(1)
    expect(comparisons.openings.rows).toMatchObject([
      {
        openingType: InstagramOpeningType.QUESTION,
        brands: [brandPost.code],
        creators: [creatorPost.code],
        companies: [],
      },
    ])
    expect(comparisons.product.groups.flatMap(({ videos }) => videos)).toEqual(
      expect.arrayContaining([brandPost.code, creatorPost.code]),
    )
    expect(comparisons.languages.map(({ readPosts }) => readPosts)).toEqual([0, 2])
    expect(comparisons.subjects).toMatchObject({
      names: [SUBJECT],
      libraryPosts: 2,
      classifiedPosts: 2,
      gaps: [],
      closest: [{ subject: SUBJECT, mentions: 5, offer: [creatorPost.code] }],
      crowdedCoverage: { comparableVideos: 0, withSubject: 0, withOpening: 0, undecided: 0 },
    })
  })

  it('refuses a project that does not exist', async () => {
    await expect(compare({ projectId: 'unknown' })).rejects.toThrow('PROJECT_NOT_FOUND')
  })

  it('refuses a collection that does not exist', async () => {
    await expect(compare({ collectionId: 'unknown' })).rejects.toThrow('INSTAGRAM_COLLECTION_NOT_FOUND')
  })
})
