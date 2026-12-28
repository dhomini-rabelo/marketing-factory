import { beforeEach, describe, expect, it } from 'vitest'
import { createID } from '@domain/base'
import { makeProject } from '@domain/competitor-analysis/application/__tests__/factories/project'
import { makeResearchMaterialItem } from '@domain/competitor-analysis/application/__tests__/factories/research-material'
import { InMemoryProjectRepository } from '@domain/competitor-analysis/application/__tests__/repositories/project'
import { InMemoryResearchMaterialRepository } from '@domain/competitor-analysis/application/__tests__/repositories/research-material'
import { ListResearchMaterialsUseCase } from '@domain/competitor-analysis/application/use-cases/research-material/list-research-materials'
import {
  ResearchMaterial,
  ResearchMaterialKind,
  ResearchName,
} from '@domain/competitor-analysis/enterprise/entities/research-material'
import { Project } from '@domain/projects'

describe('ListResearchMaterialsUseCase', () => {
  let researchMaterialRepository: InMemoryResearchMaterialRepository
  let project: Project
  let sut: ListResearchMaterialsUseCase

  beforeEach(() => {
    const projectRepository = new InMemoryProjectRepository()
    researchMaterialRepository = new InMemoryResearchMaterialRepository()
    project = makeProject()
    projectRepository.items.push(project)
    sut = new ListResearchMaterialsUseCase({
      project: projectRepository,
      researchMaterial: researchMaterialRepository,
    })
  })

  function list(offset: number) {
    return sut.execute({
      projectId: project.id.toValue(),
      research: ResearchName.YOUTUBE,
      kind: ResearchMaterialKind.TRANSCRIPT,
      offset,
    })
  }

  it('gives pages of 50 in key order, without the data', async () => {
    const itemKeys = Array.from({ length: 51 }, (_, position) => `video-${String(position).padStart(2, '0')}`)
    await researchMaterialRepository.saveMany(
      [...itemKeys].reverse().map((itemKey) =>
        ResearchMaterial.create({
          ...makeResearchMaterialItem({ itemKey }),
          projectId: project.id,
          research: ResearchName.YOUTUBE,
        }),
      ),
    )

    const firstPage = await list(0)
    const secondPage = await list(50)

    expect(firstPage.total).toBe(51)
    expect(firstPage.items.map((item) => item.itemKey)).toEqual(itemKeys.slice(0, 50))
    expect(secondPage.items.map((item) => item.itemKey)).toEqual(['video-50'])
    expect(firstPage.items[0]).not.toHaveProperty('data')
  })

  it('gives an empty page for a kind without items', async () => {
    await expect(list(0)).resolves.toEqual({ items: [], total: 0 })
  })

  it('refuses a project that does not exist', async () => {
    await expect(
      sut.execute({
        projectId: createID().toValue(),
        research: ResearchName.YOUTUBE,
        kind: ResearchMaterialKind.TRANSCRIPT,
        offset: 0,
      }),
    ).rejects.toMatchObject({ response: { code: 'PROJECT_NOT_FOUND' } })
  })
})
