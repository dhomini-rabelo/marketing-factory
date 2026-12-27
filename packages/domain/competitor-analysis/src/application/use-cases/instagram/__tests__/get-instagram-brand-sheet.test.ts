import { beforeEach, describe, expect, it } from 'vitest'
import { createID } from '@domain/base'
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
import { makeInstagramPost } from '@domain/competitor-analysis/application/__tests__/factories/instagram-post'
import { makeInstagramProfile } from '@domain/competitor-analysis/application/__tests__/factories/instagram-profile'
import { makeProject } from '@domain/competitor-analysis/application/__tests__/factories/project'
import { InMemoryCompetitorRepository } from '@domain/competitor-analysis/application/__tests__/repositories/competitor'
import { InMemoryInstagramCollectionRepository } from '@domain/competitor-analysis/application/__tests__/repositories/instagram-collection'
import { InMemoryInstagramCommentReadingRepository } from '@domain/competitor-analysis/application/__tests__/repositories/instagram-comment-reading'
import { InMemoryInstagramExternalPageRepository } from '@domain/competitor-analysis/application/__tests__/repositories/instagram-external-page'
import { InMemoryInstagramPostRepository } from '@domain/competitor-analysis/application/__tests__/repositories/instagram-post'
import { InMemoryInstagramSessionRepository } from '@domain/competitor-analysis/application/__tests__/repositories/instagram-session'
import { InMemoryProjectRepository } from '@domain/competitor-analysis/application/__tests__/repositories/project'
import { GetInstagramBrandSheetUseCase } from '@domain/competitor-analysis/application/use-cases/instagram/get-instagram-brand-sheet/get-instagram-brand-sheet'
import { InstagramCollection } from '@domain/competitor-analysis/enterprise/entities/instagram-collection'
import { InstagramCommentKind } from '@domain/competitor-analysis/enterprise/entities/instagram-comment-reading'
import { InstagramSheetField } from '@domain/competitor-analysis/enterprise/entities/instagram-external-page'
import type { InstagramPost } from '@domain/competitor-analysis/enterprise/entities/instagram-post'
import type { InstagramProfile } from '@domain/competitor-analysis/enterprise/entities/instagram-profile'
import { Project } from '@domain/projects'

const HANDLE = 'fathom.video'

describe('GetInstagramBrandSheetUseCase', () => {
  let competitorRepository: InMemoryCompetitorRepository
  let sessionRepository: InMemoryInstagramSessionRepository
  let postRepository: InMemoryInstagramPostRepository
  let commentRepository: InMemoryInstagramCommentReadingRepository
  let pageRepository: InMemoryInstagramExternalPageRepository
  let project: Project
  let collection: InstagramCollection
  let competitorId: string
  let sut: GetInstagramBrandSheetUseCase

  beforeEach(() => {
    const projectRepository = new InMemoryProjectRepository()
    const collectionRepository = new InMemoryInstagramCollectionRepository()
    competitorRepository = new InMemoryCompetitorRepository()
    sessionRepository = new InMemoryInstagramSessionRepository(collectionRepository)
    postRepository = new InMemoryInstagramPostRepository()
    commentRepository = new InMemoryInstagramCommentReadingRepository()
    pageRepository = new InMemoryInstagramExternalPageRepository()
    project = makeProject()
    projectRepository.items.push(project)
    collection = makeInstagramCollection({ projectId: project.id })
    collectionRepository.collections = [collection]
    const competitor = makeCompetitor({ name: 'Fathom', projectId: project.id })
    competitorRepository.items.push(competitor)
    competitorId = competitor.id.toValue()
    sut = new GetInstagramBrandSheetUseCase({
      project: projectRepository,
      competitor: competitorRepository,
      instagramCollection: collectionRepository,
      instagramSession: sessionRepository,
      instagramPost: postRepository,
      instagramCommentReading: commentRepository,
      instagramExternalPage: pageRepository,
    })
  })

  const readSheet = async () => {
    const { sheet } = await sut.execute({
      projectId: project.id.toValue(),
      collectionId: collection.id.toValue(),
      competitorId,
    })

    return sheet
  }

  const addProfile = (overrides: Partial<InstagramProfile> = {}) =>
    sessionRepository.profiles.push(
      makeInstagramProfile({
        collectionId: collection.id,
        handle: HANDLE,
        competitorId: createID(competitorId),
        ...overrides,
      }),
    )

  const addPost = async (overrides: Partial<InstagramPost> = {}) => {
    const post = makeInstagramPost({ collectionId: collection.id, account: HANDLE, ...overrides })

    await postRepository.savePost({ post, topics: [] })

    return post
  }

  const addVideos = async (openingTypes: string[]) => {
    for (const openingType of openingTypes) {
      const { claudeReading } = makeInstagramPost()

      await addPost({ claudeReading: { ...claudeReading, openingType } })
    }
  }

  const addComments = async (kinds: InstagramCommentKind[]) => {
    const post = await addPost()

    await commentRepository.save(
      makeInstagramCommentReading({
        collectionId: collection.id,
        code: post.code,
        comments: kinds.map((kind, index) => makeInstagramComment({ number: index + 1, kind })),
      }),
    )
  }

  it('lists the accounts of the brand and leaves the other profiles out', async () => {
    addProfile()
    addProfile({ handle: 'otter.ai', competitorId: createID('otter.ai') })

    expect((await readSheet()).accounts).toEqual([HANDLE])
  })

  it('takes the newest followers reading between the profile and the posts', async () => {
    addProfile({ followers: 100, followersReadAt: new Date('2026-12-20') })
    const post = await addPost({
      facts: { ...makeInstagramPost().facts, followers: 200 },
      followersReadAt: new Date('2026-12-26'),
    })

    expect((await readSheet()).followers).toEqual({
      value: 200,
      reason: null,
      readAt: new Date('2026-12-26'),
      source: post.link,
    })
  })

  it('tells the reason saved in the profile when no followers were measured', async () => {
    addProfile({
      followers: null,
      followersReadAt: null,
      followersSource: null,
      notMeasured: { followers: 'the profile hides the number' },
    })

    expect((await readSheet()).followers.reason).toBe('the profile hides the number')
  })

  it('does not deny a saved profile that brought no followers and no reason', async () => {
    sessionRepository.profiles = [
      makeInstagramProfile({
        collectionId: collection.id,
        handle: HANDLE,
        competitorId: createID(competitorId),
        followers: null,
        followersReadAt: null,
        notMeasured: {},
      }),
    ]

    const sheet = await readSheet()

    expect(sheet.accounts).toEqual([HANDLE])
    expect(sheet.followers.reason).toBe('a leitura do perfil não trouxe os seguidores')
  })

  it('tells that the profile was not saved when no profile of the brand exists', async () => {
    const sheet = await readSheet()

    expect(sheet.accounts).toEqual([])
    expect(sheet.followers).toEqual({
      value: null,
      reason: 'o perfil não foi gravado nesta coleta',
      readAt: null,
      source: null,
    })
    expect(sheet.posts).toEqual({ own: [], mentioning: [] })
  })

  it('separates the posts of the account from the posts of others that cite the brand', async () => {
    addProfile()
    const facts = { ...makeInstagramPost().facts, mentionedBrands: [' FATHOM '] }
    const own = await addPost({ facts })
    const mention = await addPost({ account: 'creator', facts })
    await addPost({ account: 'other' })

    const { posts } = await readSheet()

    expect(posts.own.map((post) => post.code)).toEqual([own.code])
    expect(posts.mentioning).toEqual([
      {
        code: mention.code,
        link: mention.link,
        account: 'creator',
        publishedAt: mention.publishedAt,
        views: mention.facts.publicPageViews,
      },
    ])
  })

  it('does not conclude the most used opening with 4 watched videos', async () => {
    addProfile()
    await addVideos(['question', 'question', 'question', 'question'])

    expect((await readSheet()).opening).toEqual({ openingType: null, count: 0, watched: 4 })
  })

  it('tells the most used opening from 5 watched videos', async () => {
    addProfile()
    await addVideos(['question', 'command', 'command', 'command', 'question'])

    expect((await readSheet()).opening).toEqual({
      openingType: 'command',
      count: 3,
      watched: 5,
    })
  })

  it('does not elect one opening when two are tied as the most used', async () => {
    addProfile()
    await addVideos(['question', 'question', 'command', 'command', 'story'])

    const { opening } = await readSheet()

    expect(opening).toEqual({ openingType: null, count: 2, watched: 5 })
  })

  it('tells only the total read with 19 comments', async () => {
    addProfile()
    await addComments(Array<InstagramCommentKind>(19).fill(InstagramCommentKind.PRAISE))

    expect((await readSheet()).comments).toEqual({ read: 19, kinds: null })
  })

  it('counts the kinds of comment from 20 comments', async () => {
    addProfile()
    await addComments([
      ...Array<InstagramCommentKind>(8).fill(InstagramCommentKind.PRAISE),
      ...Array<InstagramCommentKind>(12).fill(InstagramCommentKind.QUESTION),
    ])

    expect((await readSheet()).comments).toEqual({
      read: 20,
      kinds: [
        { kind: InstagramCommentKind.QUESTION, count: 12 },
        { kind: InstagramCommentKind.PRAISE, count: 8 },
      ],
    })
  })

  it('fills the nine outside fields with the newest page of the brand', async () => {
    const brand = { competitorId, fields: [InstagramSheetField.PRICE] }
    const older = makeInstagramExternalPage({
      collectionId: collection.id,
      readAt: new Date('2026-12-20'),
      facts: [makeInstagramExternalFact({ brand })],
    })
    const newer = makeInstagramExternalPage({
      collectionId: collection.id,
      readAt: new Date('2026-12-26'),
      facts: [
        makeInstagramExternalFact({ brand }),
        makeInstagramExternalFact({
          brand: { competitorId: 'otter.ai', fields: [InstagramSheetField.SITE] },
        }),
      ],
    })
    await pageRepository.save(older)
    await pageRepository.save(newer)

    const { outside } = await readSheet()

    expect(outside.map((fact) => fact.field)).toEqual(Object.values(InstagramSheetField))
    expect(outside[1]).toEqual({
      field: InstagramSheetField.PRICE,
      statement: newer.facts[0].statement,
      figure: newer.facts[0].figure,
      url: newer.url,
      readAt: newer.readAt,
      reason: null,
    })
    expect(outside[0]).toEqual({
      field: InstagramSheetField.SITE,
      statement: null,
      figure: null,
      url: null,
      readAt: null,
      reason: 'nenhuma página gravada traz este dado',
    })
  })

  it('does not find a competitor of another project', async () => {
    const other = makeCompetitor({ name: 'Otter' })
    competitorRepository.items.push(other)
    competitorId = other.id.toValue()

    await expect(readSheet()).rejects.toThrow('COMPETITOR_NOT_FOUND')
  })
})
