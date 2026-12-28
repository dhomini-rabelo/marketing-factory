import { beforeEach, describe, expect, it } from 'vitest'
import { createID } from '@domain/base'
import { makeProject } from '@domain/competitor-analysis/application/__tests__/factories/project'
import { makeResearchMaterialItem } from '@domain/competitor-analysis/application/__tests__/factories/research-material'
import { InMemoryProjectRepository } from '@domain/competitor-analysis/application/__tests__/repositories/project'
import { InMemoryResearchMaterialRepository } from '@domain/competitor-analysis/application/__tests__/repositories/research-material'
import { SaveResearchMaterialsUseCase } from '@domain/competitor-analysis/application/use-cases/research-material/save-research-materials'
import { ResearchName } from '@domain/competitor-analysis/enterprise/entities/research-material'
import { Project } from '@domain/projects'

describe('SaveResearchMaterialsUseCase', () => {
  let researchMaterialRepository: InMemoryResearchMaterialRepository
  let project: Project
  let sut: SaveResearchMaterialsUseCase

  beforeEach(() => {
    const projectRepository = new InMemoryProjectRepository()
    researchMaterialRepository = new InMemoryResearchMaterialRepository()
    project = makeProject()
    projectRepository.items.push(project)
    sut = new SaveResearchMaterialsUseCase({
      project: projectRepository,
      researchMaterial: researchMaterialRepository,
    })
  })

  function save(itemKeys: string[]) {
    return sut.execute({
      projectId: project.id.toValue(),
      research: ResearchName.YOUTUBE,
      items: itemKeys.map((itemKey) => makeResearchMaterialItem({ itemKey })),
    })
  }

  it('records the items of the research in the project', async () => {
    const result = await save(['first', 'second'])

    expect(result).toEqual({ created: 2, updated: 0 })
    expect(researchMaterialRepository.items.map((item) => item.props)).toEqual(
      ['first', 'second'].map((itemKey) => ({
        ...makeResearchMaterialItem({ itemKey }),
        projectId: project.id,
        research: ResearchName.YOUTUBE,
      })),
    )
  })

  it('replaces the sent items and keeps the ones left out', async () => {
    await save(['first', 'second'])

    const result = await save(['second', 'third'])

    expect(result).toEqual({ created: 1, updated: 1 })
    expect(researchMaterialRepository.items.map((item) => item.props.itemKey)).toEqual([
      'first',
      'second',
      'third',
    ])
  })

  it('refuses a project that does not exist', async () => {
    await expect(
      sut.execute({
        projectId: createID().toValue(),
        research: ResearchName.YOUTUBE,
        items: [makeResearchMaterialItem()],
      }),
    ).rejects.toMatchObject({ response: { code: 'PROJECT_NOT_FOUND' } })
    expect(researchMaterialRepository.items).toEqual([])
  })
})
