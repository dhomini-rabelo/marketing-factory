import { beforeEach, describe, expect, it } from 'vitest'
import { makeInstagramCollection } from '@domain/competitor-analysis/application/__tests__/factories/instagram-collection'
import { makeInstagramHashtag } from '@domain/competitor-analysis/application/__tests__/factories/instagram-hashtag'
import { makeInstagramLink } from '@domain/competitor-analysis/application/__tests__/factories/instagram-link'
import { makeInstagramSession } from '@domain/competitor-analysis/application/__tests__/factories/instagram-session'
import { makeProject } from '@domain/competitor-analysis/application/__tests__/factories/project'
import { InMemoryInstagramCollectionRepository } from '@domain/competitor-analysis/application/__tests__/repositories/instagram-collection'
import { InMemoryInstagramSessionRepository } from '@domain/competitor-analysis/application/__tests__/repositories/instagram-session'
import { InMemoryProjectRepository } from '@domain/competitor-analysis/application/__tests__/repositories/project'
import { makePostCode } from '@domain/competitor-analysis/application/__tests__/utils/make-post-code'
import { ListInstagramLinksUseCase } from '@domain/competitor-analysis/application/use-cases/instagram/list-instagram-links/list-instagram-links'
import { InstagramCollection } from '@domain/competitor-analysis/enterprise/entities/instagram-collection'
import { Project } from '@domain/projects'

describe('ListInstagramLinksUseCase', () => {
  let projects: InMemoryProjectRepository
  let collections: InMemoryInstagramCollectionRepository
  let sessions: InMemoryInstagramSessionRepository
  let project: Project
  let collection: InstagramCollection
  let useCase: ListInstagramLinksUseCase

  beforeEach(() => {
    projects = new InMemoryProjectRepository()
    collections = new InMemoryInstagramCollectionRepository()
    sessions = new InMemoryInstagramSessionRepository(collections)
    project = makeProject()
    projects.items.push(project)
    collection = makeInstagramCollection({ projectId: project.id })
    collections.collections.push(collection)
    useCase = new ListInstagramLinksUseCase({
      project: projects,
      instagramCollection: collections,
      instagramSession: sessions,
    })
  })

  const execute = () =>
    useCase.execute({ projectId: project.id.toValue(), collectionId: 'latest' })

  it('returns what the collection brought and the posts to read', async () => {
    const code = makePostCode('2026-12-01T12:00:00Z')
    const collectionId = collection.id

    sessions.links.push(
      makeInstagramLink({ collectionId, source: 'b', position: 1, code }),
      makeInstagramLink({
        collectionId,
        source: 'a',
        position: 2,
        code: makePostCode('2024-12-01T12:00:00Z'),
      }),
    )
    sessions.hashtags.push(makeInstagramHashtag({ collectionId, tag: 'b' }))
    sessions.sessions.push(
      makeInstagramSession({
        collectionId,
        step: 1,
        number: 2,
        notMeasured: [{ item: 'link', reason: 'unavailable' }],
      }),
    )

    const result = await execute()

    expect(result.links.map((link) => link.source)).toEqual(['a', 'b'])
    expect(result.hashtags).toHaveLength(1)
    expect(result.profiles).toEqual([])
    expect(result.notMeasured).toEqual([
      { item: 'link', reason: 'unavailable', step: 1, session: 2 },
    ])
    expect(result.selected.map((post) => post.code)).toEqual([code])
  })

  it('returns empty lists for a collection with nothing saved', async () => {
    await expect(execute()).resolves.toEqual({
      links: [],
      profiles: [],
      hashtags: [],
      notMeasured: [],
      selected: [],
    })
  })
})
