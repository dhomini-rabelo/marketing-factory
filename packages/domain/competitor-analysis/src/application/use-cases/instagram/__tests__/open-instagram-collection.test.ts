import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { createID } from '@domain/base'
import { makeCompetitor } from '@domain/competitor-analysis/application/__tests__/factories/competitor'
import { makeProject } from '@domain/competitor-analysis/application/__tests__/factories/project'
import { InMemoryCompetitorRepository } from '@domain/competitor-analysis/application/__tests__/repositories/competitor'
import { InMemoryInstagramCollectionRepository } from '@domain/competitor-analysis/application/__tests__/repositories/instagram-collection'
import { InMemoryProjectRepository } from '@domain/competitor-analysis/application/__tests__/repositories/project'
import { InstagramCollectionAlreadyOpenError } from '@domain/competitor-analysis/application/errors/instagram-collection-already-open-error'
import { NoActiveCompetitorsError } from '@domain/competitor-analysis/application/errors/no-active-competitors-error'
import { OpenInstagramCollectionUseCase } from '@domain/competitor-analysis/application/use-cases/instagram/open-instagram-collection'
import { CompetitorApproval } from '@domain/competitor-analysis/enterprise/entities/competitor'
import { InstagramOpenedBy } from '@domain/competitor-analysis/enterprise/entities/instagram-collection'
import { Project } from '@domain/projects'

describe('OpenInstagramCollectionUseCase', () => {
  let projectRepository: InMemoryProjectRepository
  let competitorRepository: InMemoryCompetitorRepository
  let collectionRepository: InMemoryInstagramCollectionRepository
  let project: Project
  let sut: OpenInstagramCollectionUseCase

  const input = () => ({
    projectId: project.id.toValue(),
    startedAt: '2026-12-26',
    openedBy: InstagramOpenedBy.GROK_LOGIN_READING,
  })

  const approveCompetitor = () => {
    competitorRepository.items.push(makeCompetitor({ projectId: project.id }))
    competitorRepository.approvals.set(project.id.toValue(), CompetitorApproval.APPROVED)
  }

  beforeEach(() => {
    projectRepository = new InMemoryProjectRepository()
    competitorRepository = new InMemoryCompetitorRepository()
    collectionRepository = new InMemoryInstagramCollectionRepository()
    project = makeProject()
    projectRepository.items.push(project)
    sut = new OpenInstagramCollectionUseCase({
      project: projectRepository,
      competitor: competitorRepository,
      instagramCollection: collectionRepository,
    })
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('opens a dated collection that has not started the first step', async () => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date('2026-12-27T10:00:00Z'))
    approveCompetitor()

    const { collection, wasCreated } = await sut.execute(input())

    expect(wasCreated).toBe(true)
    expect(collection.props).toEqual({
      projectId: project.id,
      startedAt: new Date('2026-12-26'),
      stepOneStartedAt: null,
      openedBy: InstagramOpenedBy.GROK_LOGIN_READING,
      createdAt: new Date('2026-12-27T10:00:00Z'),
    })
    expect(collectionRepository.collections).toEqual([collection])
  })

  it('returns the collection of the same date instead of opening another', async () => {
    approveCompetitor()
    const first = await sut.execute(input())

    const repeated = await sut.execute({ ...input(), startNew: true })

    expect(repeated.wasCreated).toBe(false)
    expect(repeated.collection).toBe(first.collection)
    expect(collectionRepository.collections).toHaveLength(1)
  })

  it('refuses a second open collection and points to the latest one', async () => {
    approveCompetitor()
    const first = await sut.execute(input())

    const attempt = sut.execute({ ...input(), startedAt: '2026-12-30' })

    await expect(attempt).rejects.toThrow(InstagramCollectionAlreadyOpenError)
    await expect(attempt).rejects.toMatchObject({ collectionId: first.collection.id.toValue() })
    expect(collectionRepository.collections).toHaveLength(1)
  })

  it('opens another collection when the person asks for a new one', async () => {
    approveCompetitor()
    await sut.execute(input())

    const second = await sut.execute({ ...input(), startedAt: '2026-12-30', startNew: true })

    expect(second.wasCreated).toBe(true)
    expect(collectionRepository.collections).toHaveLength(2)
  })

  it('ignores the collections of other projects', async () => {
    approveCompetitor()
    await sut.execute(input())
    const other = makeProject()
    projectRepository.items.push(other)
    competitorRepository.items.push(makeCompetitor({ projectId: other.id }))
    competitorRepository.approvals.set(other.id.toValue(), CompetitorApproval.APPROVED)

    const opened = await sut.execute({ ...input(), projectId: other.id.toValue() })

    expect(opened.wasCreated).toBe(true)
    expect(opened.collection.props.projectId).toEqual(other.id)
  })

  it('refuses a project without approved competitors', async () => {
    competitorRepository.items.push(makeCompetitor({ projectId: project.id }))

    await expect(sut.execute(input())).rejects.toThrow(NoActiveCompetitorsError)
    expect(collectionRepository.collections).toEqual([])
  })

  it('refuses a project whose competitors are all incorrect', async () => {
    competitorRepository.items.push(makeCompetitor({ projectId: project.id, incorrect: true }))
    competitorRepository.approvals.set(project.id.toValue(), CompetitorApproval.APPROVED)

    await expect(sut.execute(input())).rejects.toThrow(NoActiveCompetitorsError)
  })

  it('refuses an unknown project', async () => {
    const attempt = sut.execute({ ...input(), projectId: createID().toValue() })

    await expect(attempt).rejects.toThrow()
    expect(collectionRepository.collections).toEqual([])
  })
})
