import { beforeEach, describe, expect, it } from 'vitest'
import { createID } from '@domain/base'
import { makeInstagramCollection } from '@domain/competitor-analysis/application/__tests__/factories/instagram-collection'
import { InMemoryInstagramCollectionRepository } from '@domain/competitor-analysis/application/__tests__/repositories/instagram-collection'
import { resolveInstagramCollection } from '@domain/competitor-analysis/application/use-cases/instagram/resolve-instagram-collection'

describe('resolveInstagramCollection', () => {
  const projectId = createID()
  let collectionRepository: InMemoryInstagramCollectionRepository

  const resolve = (collectionId: string) =>
    resolveInstagramCollection(
      { instagramCollection: collectionRepository },
      { projectId, collectionId },
    )

  beforeEach(() => {
    collectionRepository = new InMemoryInstagramCollectionRepository()
  })

  it('resolves latest to the collection with the latest start date', async () => {
    const newer = makeInstagramCollection({ projectId, startedAt: new Date('2026-12-30') })
    const older = makeInstagramCollection({ projectId, startedAt: new Date('2026-12-20') })
    collectionRepository.collections.push(newer, older)

    await expect(resolve('latest')).resolves.toBe(newer)
  })

  it('resolves a collection by id', async () => {
    const older = makeInstagramCollection({ projectId, startedAt: new Date('2026-12-20') })
    collectionRepository.collections.push(older, makeInstagramCollection({ projectId }))

    await expect(resolve(older.id.toValue())).resolves.toBe(older)
  })

  it('does not reach the collection of another project', async () => {
    const foreign = makeInstagramCollection()
    collectionRepository.collections.push(foreign)

    await expect(resolve(foreign.id.toValue())).rejects.toMatchObject({
      response: { code: 'INSTAGRAM_COLLECTION_NOT_FOUND' },
    })
    await expect(resolve('latest')).rejects.toMatchObject({
      response: { code: 'INSTAGRAM_COLLECTION_NOT_FOUND' },
    })
  })
})
