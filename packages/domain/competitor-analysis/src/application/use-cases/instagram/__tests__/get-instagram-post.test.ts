import { beforeEach, describe, expect, it } from 'vitest'
import { makeInstagramCollection } from '@domain/competitor-analysis/application/__tests__/factories/instagram-collection'
import {
  makeInstagramPost,
  makeInstagramPostTopic,
} from '@domain/competitor-analysis/application/__tests__/factories/instagram-post'
import { makeInstagramCommentReading } from '@domain/competitor-analysis/application/__tests__/factories/instagram-comment-reading'
import { makeProject } from '@domain/competitor-analysis/application/__tests__/factories/project'
import { InMemoryInstagramCollectionRepository } from '@domain/competitor-analysis/application/__tests__/repositories/instagram-collection'
import { InMemoryInstagramCommentReadingRepository } from '@domain/competitor-analysis/application/__tests__/repositories/instagram-comment-reading'
import { InMemoryInstagramPostRepository } from '@domain/competitor-analysis/application/__tests__/repositories/instagram-post'
import { InMemoryInstagramSessionRepository } from '@domain/competitor-analysis/application/__tests__/repositories/instagram-session'
import { InMemoryProjectRepository } from '@domain/competitor-analysis/application/__tests__/repositories/project'
import { GetInstagramPostUseCase } from '@domain/competitor-analysis/application/use-cases/instagram/get-instagram-post'
import { InstagramCollection } from '@domain/competitor-analysis/enterprise/entities/instagram-collection'
import { Project } from '@domain/projects'

describe('GetInstagramPostUseCase', () => {
  let postRepository: InMemoryInstagramPostRepository
  let readingRepository: InMemoryInstagramCommentReadingRepository
  let projectRepository: InMemoryProjectRepository
  let project: Project
  let collection: InstagramCollection
  let sut: GetInstagramPostUseCase

  beforeEach(() => {
    projectRepository = new InMemoryProjectRepository()
    const collectionRepository = new InMemoryInstagramCollectionRepository()
    postRepository = new InMemoryInstagramPostRepository()
    readingRepository = new InMemoryInstagramCommentReadingRepository()
    project = makeProject()
    collection = makeInstagramCollection({ projectId: project.id })
    projectRepository.items.push(project)
    collectionRepository.collections.push(collection)
    sut = new GetInstagramPostUseCase({
      project: projectRepository,
      instagramCollection: collectionRepository,
      instagramSession: new InMemoryInstagramSessionRepository(collectionRepository),
      instagramPost: postRepository,
      instagramCommentReading: readingRepository,
    })
  })

  function execute(code: string) {
    return sut.execute({ projectId: project.id.toValue(), collectionId: 'latest', code })
  }

  it('brings the whole post with the speech, even when no topic was confirmed', async () => {
    const speech = [{ startSeconds: 0, endSeconds: 2, text: 'stop taking notes' }]
    const post = makeInstagramPost({
      collectionId: collection.id,
      facts: { ...makeInstagramPost().facts, speech },
    })
    const topics = [makeInstagramPostTopic({ confirmed: false })]
    postRepository.states.push({ post, topics })

    const described = await execute(post.code)

    expect(described.post).toEqual(post)
    expect(described.topics).toEqual(topics)
    expect(described.metrics.timesNormalReason).toBe('video-tab-not-read')
  })

  function savePostWithComments(comments: number | null) {
    const post = makeInstagramPost({
      collectionId: collection.id,
      facts: { ...makeInstagramPost().facts, comments },
    })
    postRepository.states.push({ post, topics: [] })

    return post
  }

  async function saveReading(overrides: Parameters<typeof makeInstagramCommentReading>[0]) {
    const reading = makeInstagramCommentReading({ collectionId: collection.id, ...overrides })
    await readingRepository.save(reading)

    return reading
  }

  it('brings no comment reading for a post whose comments were never delivered', async () => {
    const post = savePostWithComments(8115)
    await saveReading({ code: 'another' })

    const described = await execute(post.code)

    expect(described.commentReading).toBeNull()
  })

  it('brings the read comments with the read count and the total of the post', async () => {
    const post = savePostWithComments(8115)
    const reading = await saveReading({ code: post.code })

    const described = await execute(post.code)

    expect(described.commentReading).toEqual({
      readAt: reading.readAt,
      comments: reading.comments,
      notMeasured: {},
      readCount: 1,
      totalCount: 8115,
    })
  })

  it('tells comments read and none found apart from comments not measured', async () => {
    const post = savePostWithComments(0)
    await saveReading({ code: post.code, comments: [] })

    const described = await execute(post.code)

    expect(described.commentReading).toMatchObject({ comments: [], readCount: 0, totalCount: 0 })
  })

  it('brings the reason of comments that were not measured', async () => {
    const post = savePostWithComments(null)
    await saveReading({
      code: post.code,
      comments: null,
      notMeasured: { comments: 'comments closed' },
    })

    const described = await execute(post.code)

    expect(described.commentReading).toMatchObject({
      comments: null,
      notMeasured: { comments: 'comments closed' },
      readCount: null,
      totalCount: null,
    })
  })

  it('refuses the collection of another project', async () => {
    const otherProject = makeProject()
    const post = savePostWithComments(1)
    await saveReading({ code: post.code })
    projectRepository.items.push(otherProject)

    await expect(
      sut.execute({
        projectId: otherProject.id.toValue(),
        collectionId: collection.id.toValue(),
        code: post.code,
      }),
    ).rejects.toMatchObject({ response: { code: 'INSTAGRAM_COLLECTION_NOT_FOUND' } })
  })

  it('refuses a post that was not saved', async () => {
    await expect(execute('DgFw8w-xrJD')).rejects.toMatchObject({
      response: { code: 'INSTAGRAM_POST_NOT_FOUND' },
    })
  })
})
