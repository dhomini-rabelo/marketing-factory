import { beforeEach, describe, expect, it } from 'vitest'
import { createID } from '@domain/base'
import { makeProject } from '@domain/competitor-analysis/application/__tests__/factories/project'
import { makeResearchMaterialItem } from '@domain/competitor-analysis/application/__tests__/factories/research-material'
import { InMemoryProjectRepository } from '@domain/competitor-analysis/application/__tests__/repositories/project'
import { InMemoryResearchMaterialRepository } from '@domain/competitor-analysis/application/__tests__/repositories/research-material'
import { GetResearchMaterialUseCase } from '@domain/competitor-analysis/application/use-cases/research-material/get-research-material'
import {
  ResearchMaterial,
  ResearchName,
} from '@domain/competitor-analysis/enterprise/entities/research-material'
import { Project } from '@domain/projects'

describe('GetResearchMaterialUseCase', () => {
  let projectRepository: InMemoryProjectRepository
  let material: ResearchMaterial
  let project: Project
  let sut: GetResearchMaterialUseCase

  beforeEach(async () => {
    projectRepository = new InMemoryProjectRepository()
    const researchMaterialRepository = new InMemoryResearchMaterialRepository()
    project = makeProject()
    projectRepository.items.push(project)
    material = ResearchMaterial.create({
      ...makeResearchMaterialItem(),
      projectId: project.id,
      research: ResearchName.YOUTUBE,
    })
    await researchMaterialRepository.saveMany([material])
    sut = new GetResearchMaterialUseCase({
      project: projectRepository,
      researchMaterial: researchMaterialRepository,
    })
  })

  function get(overrides: { projectId?: string; research?: ResearchName; materialId?: string } = {}) {
    return sut.execute({
      projectId: project.id.toValue(),
      research: ResearchName.YOUTUBE,
      materialId: material.id.toValue(),
      ...overrides,
    })
  }

  const notFound = { response: { code: 'RESEARCH_MATERIAL_NOT_FOUND', errorType: 'NOT_FOUND' } }

  it('gives the item with its data', async () => {
    const result = await get()

    expect(result.props).toEqual(material.props)
  })

  it('refuses an item that does not exist', async () => {
    await expect(get({ materialId: createID().toValue() })).rejects.toMatchObject(notFound)
  })

  it('refuses an item of another project', async () => {
    const otherProject = makeProject()
    projectRepository.items.push(otherProject)

    await expect(get({ projectId: otherProject.id.toValue() })).rejects.toMatchObject(notFound)
  })

  it('refuses an item of another research', async () => {
    await expect(get({ research: ResearchName.REDDIT })).rejects.toMatchObject(notFound)
  })

  it('refuses a project that does not exist', async () => {
    await expect(get({ projectId: createID().toValue() })).rejects.toMatchObject({
      response: { code: 'PROJECT_NOT_FOUND' },
    })
  })
})
