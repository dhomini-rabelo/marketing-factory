import { beforeEach, describe, expect, it, vi } from 'vitest'
import { createID } from '@domain/base'
import { makeInstagramCollection } from '@domain/competitor-analysis/application/__tests__/factories/instagram-collection'
import {
  makeInstagramComment,
  makeInstagramCommentReading,
} from '@domain/competitor-analysis/application/__tests__/factories/instagram-comment-reading'
import { makeInstagramLink } from '@domain/competitor-analysis/application/__tests__/factories/instagram-link'
import {
  makeInstagramPost,
  makeInstagramPostTopic,
} from '@domain/competitor-analysis/application/__tests__/factories/instagram-post'
import { makeProject } from '@domain/competitor-analysis/application/__tests__/factories/project'
import { InMemoryInstagramCollectionRepository } from '@domain/competitor-analysis/application/__tests__/repositories/instagram-collection'
import { InMemoryInstagramCommentReadingRepository } from '@domain/competitor-analysis/application/__tests__/repositories/instagram-comment-reading'
import { InMemoryInstagramPostRepository } from '@domain/competitor-analysis/application/__tests__/repositories/instagram-post'
import { InMemoryInstagramSessionRepository } from '@domain/competitor-analysis/application/__tests__/repositories/instagram-session'
import { InMemoryProjectRepository } from '@domain/competitor-analysis/application/__tests__/repositories/project'
import { GetInstagramLibraryUseCase } from '@domain/competitor-analysis/application/use-cases/instagram/get-instagram-library/get-instagram-library'
import { InstagramCollection } from '@domain/competitor-analysis/enterprise/entities/instagram-collection'
import {
  InstagramLink,
  InstagramLinkOrigin,
} from '@domain/competitor-analysis/enterprise/entities/instagram-link'
import { InstagramPost } from '@domain/competitor-analysis/enterprise/entities/instagram-post'
import { InstagramTopic } from '@domain/competitor-analysis/enterprise/entities/instagram-topic'
import { Project } from '@domain/projects'

describe('GetInstagramLibraryUseCase', () => {
  let sessionRepository: InMemoryInstagramSessionRepository
  let postRepository: InMemoryInstagramPostRepository
  let readingRepository: InMemoryInstagramCommentReadingRepository
  let project: Project
  let collection: InstagramCollection
  let sut: GetInstagramLibraryUseCase

  beforeEach(() => {
    const projectRepository = new InMemoryProjectRepository()
    const collectionRepository = new InMemoryInstagramCollectionRepository()
    sessionRepository = new InMemoryInstagramSessionRepository(collectionRepository)
    postRepository = new InMemoryInstagramPostRepository()
    readingRepository = new InMemoryInstagramCommentReadingRepository()
    project = makeProject()
    collection = makeInstagramCollection({ projectId: project.id })
    projectRepository.items.push(project)
    collectionRepository.collections.push(collection)
    sut = new GetInstagramLibraryUseCase({
      project: projectRepository,
      instagramCollection: collectionRepository,
      instagramSession: sessionRepository,
      instagramPost: postRepository,
      instagramCommentReading: readingRepository,
    })
  })

  function savePost(overrides: Partial<InstagramPost>, topics = [makeInstagramPostTopic()]) {
    const post = makeInstagramPost({ collectionId: collection.id, ...overrides })
    postRepository.states.push({ post, topics })

    return post
  }

  function readViews(publicPageViews: number | null) {
    return { ...makeInstagramPost().facts, publicPageViews }
  }

  function execute() {
    return sut.execute({ projectId: project.id.toValue(), collectionId: 'latest' })
  }

  it('brings only how many comments were read of each post, asking for them once', async () => {
    const read = savePost({ facts: readViews(30) })
    const readWithNone = savePost({ facts: readViews(20) })
    const notMeasured = savePost({ facts: readViews(10) })
    const neverRead = savePost({ facts: readViews(null) })
    const comments = [
      makeInstagramComment({ number: 1 }),
      makeInstagramComment({ number: 2 }),
    ]
    readingRepository.readings.push(
      makeInstagramCommentReading({ collectionId: collection.id, code: read.code, comments }),
      makeInstagramCommentReading({
        collectionId: collection.id,
        code: readWithNone.code,
        comments: [],
      }),
      makeInstagramCommentReading({
        collectionId: collection.id,
        code: notMeasured.code,
        comments: null,
        notMeasured: { comments: 'comments closed' },
      }),
      makeInstagramCommentReading({ code: neverRead.code }),
    )
    const list = vi.spyOn(readingRepository, 'list')
    const find = vi.spyOn(readingRepository, 'find')

    const library = await execute()

    expect(library.posts.map(({ readCommentsCount }) => readCommentsCount)).toEqual([
      2,
      0,
      null,
      null,
    ])
    expect(library.posts.some((post) => 'commentReading' in post)).toBe(false)
    expect(list).toHaveBeenCalledTimes(1)
    expect(find).not.toHaveBeenCalled()
  })

  it('brings the 24 topics even when nothing was read', async () => {
    const library = await execute()

    expect(library.collectionId).toEqual(collection.id)
    expect(library.totalPosts).toBe(0)
    expect(library.posts).toEqual([])
    expect(library.topicOrder).toEqual(Object.values(InstagramTopic))
    expect(library.topics.map(({ topic }) => topic)).toEqual(library.topicOrder)
    expect(library.topicOrder).toHaveLength(24)
  })

  it('orders by the public page views and leaves the posts not measured at the end', async () => {
    const notMeasured = savePost({ facts: readViews(null) })
    const small = savePost({ facts: readViews(10) })
    const big = savePost({ facts: readViews(1000) })

    const library = await execute()

    expect(library.posts.map(({ post }) => post.code)).toEqual([
      big.code,
      small.code,
      notMeasured.code,
    ])
  })

  it('counts a post of two topics once and leaves the off topic post out', async () => {
    savePost({}, [
      makeInstagramPostTopic(),
      makeInstagramPostTopic({ topic: InstagramTopic.SALES }),
    ])
    savePost({}, [makeInstagramPostTopic({ confirmed: false })])

    const library = await execute()
    const meetingNotes = library.topics[0]
    const sales = library.topics.find(({ topic }) => topic === InstagramTopic.SALES)

    expect(library.totalPosts).toBe(1)
    expect(library.posts).toHaveLength(1)
    expect(meetingNotes).toMatchObject({ posts: 1, discarded: 1 })
    expect(sales).toMatchObject({ posts: 1, discarded: 0 })
  })

  function listCodes(posts: { post: InstagramPost }[]) {
    return posts.map(({ post }) => post.code)
  }

  it('brings a post with only refused topics apart, out of the posts and of the total', async () => {
    const refused = savePost({}, [makeInstagramPostTopic({ confirmed: false })])

    const library = await execute()

    expect(listCodes(library.postsWithoutConfirmedTopic)).toEqual([refused.code])
    expect(library.posts).toEqual([])
    expect(library.totalPosts).toBe(0)
  })

  it('keeps a post with a confirmed and a refused topic only among the posts', async () => {
    const post = savePost({}, [
      makeInstagramPostTopic(),
      makeInstagramPostTopic({ topic: InstagramTopic.SALES, confirmed: false }),
    ])

    const library = await execute()

    expect(listCodes(library.posts)).toEqual([post.code])
    expect(library.postsWithoutConfirmedTopic).toEqual([])
  })

  it('brings a post with no topic at all apart', async () => {
    const post = savePost({}, [])

    const library = await execute()

    expect(listCodes(library.postsWithoutConfirmedTopic)).toEqual([post.code])
    expect(library.posts).toEqual([])
  })

  it('orders the posts without a confirmed topic by the public page views', async () => {
    const notMeasured = savePost({ facts: readViews(null) }, [])
    const small = savePost({ facts: readViews(10) }, [])
    const big = savePost({ facts: readViews(1000) }, [])

    const library = await execute()

    expect(listCodes(library.postsWithoutConfirmedTopic)).toEqual([
      big.code,
      small.code,
      notMeasured.code,
    ])
  })

  it('reads the video tab of the post account apart from the public page number', async () => {
    const post = savePost({ account: 'creator', facts: readViews(3949) })
    const link = makeInstagramLink({
      collectionId: collection.id,
      origin: InstagramLinkOrigin.VIDEO_TAB,
      source: 'creator',
      code: post.code,
      videoTabViews: 34_100_000,
    })
    sessionRepository.links.push(link)

    const [described] = (await execute()).posts

    expect(described.post.facts.publicPageViews).toBe(3949)
    expect(described.videoTabViews).toEqual({
      value: 34_100_000,
      readAt: link.readAt,
      handle: 'creator',
      reason: null,
    })
    expect(described.metrics.timesNormalReason).toBe('views-diverge')
  })

  it('tells why the video tab number is missing', async () => {
    const unread = savePost({ account: 'unread', facts: readViews(3) })
    const outside = savePost({ account: 'creator', facts: readViews(2) })
    const unmeasured = savePost({ account: 'creator', facts: readViews(1) })
    sessionRepository.links.push(
      makeInstagramLink({
        collectionId: collection.id,
        origin: InstagramLinkOrigin.VIDEO_TAB,
        source: 'creator',
        code: unmeasured.code,
        videoTabViewsReason: 'hidden on the tab',
      }),
    )

    const library = await execute()

    expect(
      library.posts.map(({ post, videoTabViews }) => [post.code, videoTabViews.reason]),
    ).toEqual([
      [unread.code, 'video-tab-not-read'],
      [outside.code, 'not-in-video-tab'],
      [unmeasured.code, 'hidden on the tab'],
    ])
  })

  function saveTabLink(overrides: Partial<InstagramLink>) {
    const link = makeInstagramLink({
      collectionId: collection.id,
      origin: InstagramLinkOrigin.VIDEO_TAB,
      ...overrides,
    })
    sessionRepository.links.push(link)

    return link
  }

  it('keeps the number read only on the tab of another account', async () => {
    const post = savePost({ account: 'creator', facts: readViews(1000) })
    const link = saveTabLink({ source: 'brand', code: post.code, videoTabViews: 1805 })

    const [described] = (await execute()).posts

    expect(described.videoTabViews).toEqual({
      value: 1805,
      readAt: link.readAt,
      handle: 'brand',
      reason: null,
    })
    expect(described.metrics.timesNormal).toBeNull()
    expect(described.metrics.timesNormalReason).toBe('video-tab-not-read')
  })

  it('prefers the tab of the post account over a newer reading of another account', async () => {
    const post = savePost({ account: 'creator' })
    saveTabLink({
      source: 'brand',
      code: post.code,
      videoTabViews: 20,
      readAt: new Date('2026-12-27T10:00:00-03:00'),
    })
    saveTabLink({ source: 'creator', code: post.code, videoTabViews: 10 })

    const [described] = (await execute()).posts

    expect(described.videoTabViews).toMatchObject({ value: 10, handle: 'creator' })
  })

  it('picks the newest measured number among the tabs of other accounts', async () => {
    const post = savePost({ account: 'creator' })
    const readings = [
      { source: 'oldest', videoTabViews: 10, day: '24' },
      { source: 'newest', videoTabViews: 30, day: '26' },
      { source: 'middle', videoTabViews: 20, day: '25' },
      { source: 'unmeasured', videoTabViews: null, day: '27' },
    ]
    readings.forEach(({ source, videoTabViews, day }) =>
      saveTabLink({
        source,
        code: post.code,
        videoTabViews,
        readAt: new Date(`2026-12-${day}T10:00:00-03:00`),
      }),
    )

    const [described] = (await execute()).posts

    expect(described.videoTabViews).toMatchObject({ value: 30, handle: 'newest' })
  })

  it('refuses a collection that does not exist', async () => {
    await expect(
      sut.execute({ projectId: project.id.toValue(), collectionId: createID().toValue() }),
    ).rejects.toMatchObject({ response: { code: 'INSTAGRAM_COLLECTION_NOT_FOUND' } })
  })
})
