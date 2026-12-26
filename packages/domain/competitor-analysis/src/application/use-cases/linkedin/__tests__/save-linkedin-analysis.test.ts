import { beforeEach, describe, expect, it } from 'vitest'
import { createID } from '@domain/base'
import { makeLinkedinAnalysisPayload } from '@domain/competitor-analysis/application/__tests__/factories/linkedin-analysis'
import { makeProject } from '@domain/competitor-analysis/application/__tests__/factories/project'
import { InMemoryLinkedinAnalysisRepository } from '@domain/competitor-analysis/application/__tests__/repositories/linkedin-analysis'
import { InMemoryProjectRepository } from '@domain/competitor-analysis/application/__tests__/repositories/project'
import { SaveLinkedinAnalysisUseCase } from '@domain/competitor-analysis/application/use-cases/linkedin/save-linkedin-analysis'
import { Project } from '@domain/projects'

describe('save linkedin analysis', () => {
  let projectRepository: InMemoryProjectRepository
  let analysisRepository: InMemoryLinkedinAnalysisRepository
  let project: Project
  let sut: SaveLinkedinAnalysisUseCase

  beforeEach(() => {
    projectRepository = new InMemoryProjectRepository()
    analysisRepository = new InMemoryLinkedinAnalysisRepository()
    project = makeProject()
    projectRepository.items.push(project)
    sut = new SaveLinkedinAnalysisUseCase({
      project: projectRepository,
      linkedinAnalysis: analysisRepository,
    })
  })

  it('stores the analysis under the project with the save time', async () => {
    const data = makeLinkedinAnalysisPayload()

    const saved = await sut.execute({ projectId: project.id.toValue(), data })

    expect(saved.wasCreated).toBe(true)
    expect(saved.data.props.projectId).toEqual(project.id)
    expect(saved.data.props.data).toBe(data)
    expect(Number.isNaN(Date.parse(saved.data.props.savedAt))).toBe(false)
    expect(analysisRepository.items).toEqual([saved.data])
  })

  it('replaces the previous analysis of the same project keeping a single record', async () => {
    const first = await sut.execute({
      projectId: project.id.toValue(),
      data: makeLinkedinAnalysisPayload({ collectionFolder: 'coletas/2026-12-01-1' }),
    })
    const second = await sut.execute({
      projectId: project.id.toValue(),
      data: makeLinkedinAnalysisPayload({ collectionFolder: 'coletas/2026-12-24-2' }),
    })

    expect(first.wasCreated).toBe(true)
    expect(second.wasCreated).toBe(false)
    expect(second.data.id).toEqual(first.data.id)
    expect(analysisRepository.items).toHaveLength(1)
    expect(analysisRepository.items[0].props.data.collectionFolder).toBe('coletas/2026-12-24-2')
  })

  it('keeps the analysis of other projects untouched', async () => {
    const otherProject = makeProject()
    projectRepository.items.push(otherProject)

    await sut.execute({ projectId: project.id.toValue(), data: makeLinkedinAnalysisPayload() })
    const other = await sut.execute({
      projectId: otherProject.id.toValue(),
      data: makeLinkedinAnalysisPayload(),
    })

    expect(other.wasCreated).toBe(true)
    expect(analysisRepository.items).toHaveLength(2)
  })

  it('rejects an unknown project', async () => {
    await expect(
      sut.execute({ projectId: createID().toValue(), data: makeLinkedinAnalysisPayload() }),
    ).rejects.toMatchObject({ response: { code: 'PROJECT_NOT_FOUND' } })
    expect(analysisRepository.items).toHaveLength(0)
  })
})
