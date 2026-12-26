import { beforeEach, describe, expect, it } from 'vitest'
import { makeInstagramCollection } from '@domain/competitor-analysis/application/__tests__/factories/instagram-collection'
import {
  makeInstagramPost,
  makeInstagramPostTopic,
} from '@domain/competitor-analysis/application/__tests__/factories/instagram-post'
import { makeProject } from '@domain/competitor-analysis/application/__tests__/factories/project'
import { InMemoryInstagramCollectionRepository } from '@domain/competitor-analysis/application/__tests__/repositories/instagram-collection'
import { InMemoryInstagramPostRepository } from '@domain/competitor-analysis/application/__tests__/repositories/instagram-post'
import { InMemoryInstagramSessionRepository } from '@domain/competitor-analysis/application/__tests__/repositories/instagram-session'
import { InMemoryProjectRepository } from '@domain/competitor-analysis/application/__tests__/repositories/project'
import { GetInstagramPostUseCase } from '@domain/competitor-analysis/application/use-cases/instagram/get-instagram-post'
import { InstagramCollection } from '@domain/competitor-analysis/enterprise/entities/instagram-collection'
import { Project } from '@domain/projects'

describe('GetInstagramPostUseCase', () => {
  let postRepository: InMemoryInstagramPostRepository
  let project: Project
  let collection: InstagramCollection
  let sut: GetInstagramPostUseCase

  beforeEach(() => {
    const projectRepository = new InMemoryProjectRepository()
    const collectionRepository = new InMemoryInstagramCollectionRepository()
    postRepository = new InMemoryInstagramPostRepository()
    project = makeProject()
    collection = makeInstagramCollection({ projectId: project.id })
    projectRepository.items.push(project)
    collectionRepository.collections.push(collection)
    sut = new GetInstagramPostUseCase({
      project: projectRepository,
      instagramCollection: collectionRepository,
      instagramSession: new InMemoryInstagramSessionRepository(collectionRepository),
      instagramPost: postRepository,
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

  it('refuses a post that was not saved', async () => {
    await expect(execute('DgFw8w-xrJD')).rejects.toMatchObject({
      response: { code: 'INSTAGRAM_POST_NOT_FOUND' },
    })
  })
})
