import { beforeEach, describe, expect, it } from 'vitest'
import { createID, ID } from '@domain/base'
import { makeProject } from '@domain/competitor-analysis/application/__tests__/factories/project'
import { makeResearchMaterialItem } from '@domain/competitor-analysis/application/__tests__/factories/research-material'
import { InMemoryProjectRepository } from '@domain/competitor-analysis/application/__tests__/repositories/project'
import { InMemoryResearchMaterialRepository } from '@domain/competitor-analysis/application/__tests__/repositories/research-material'
import { CountResearchMaterialsUseCase } from '@domain/competitor-analysis/application/use-cases/research-material/count-research-materials'
import {
  ResearchMaterial,
  ResearchMaterialKind,
  ResearchName,
} from '@domain/competitor-analysis/enterprise/entities/research-material'
import { Project } from '@domain/projects'

describe('CountResearchMaterialsUseCase', () => {
  let researchMaterialRepository: InMemoryResearchMaterialRepository
  let project: Project
  let sut: CountResearchMaterialsUseCase

  beforeEach(() => {
    const projectRepository = new InMemoryProjectRepository()
    researchMaterialRepository = new InMemoryResearchMaterialRepository()
    project = makeProject()
    projectRepository.items.push(project)
    sut = new CountResearchMaterialsUseCase({
      project: projectRepository,
      researchMaterial: researchMaterialRepository,
    })
  })

  async function record(input: {
    projectId: ID
    research: ResearchName
    kind: ResearchMaterialKind
    itemKey: string
  }) {
    const item = makeResearchMaterialItem({ kind: input.kind, itemKey: input.itemKey })

    await researchMaterialRepository.saveMany([
      ResearchMaterial.create({ ...item, projectId: input.projectId, research: input.research }),
    ])
  }

  it('counts by kind only the items of the research in the project', async () => {
    const own = { projectId: project.id, research: ResearchName.YOUTUBE }
    await record({ ...own, kind: ResearchMaterialKind.VIDEO, itemKey: 'first' })
    await record({ ...own, kind: ResearchMaterialKind.VIDEO, itemKey: 'second' })
    await record({ ...own, kind: ResearchMaterialKind.CHANNEL, itemKey: 'third' })
    await record({ ...own, research: ResearchName.TIKTOK, kind: ResearchMaterialKind.SEARCH, itemKey: 'fourth' })
    await record({ ...own, projectId: createID(), kind: ResearchMaterialKind.PAGE, itemKey: 'fifth' })

    const result = await sut.execute({ projectId: project.id.toValue(), research: ResearchName.YOUTUBE })

    expect(result).toEqual([
      { kind: ResearchMaterialKind.CHANNEL, count: 1 },
      { kind: ResearchMaterialKind.VIDEO, count: 2 },
    ])
  })

  it('gives no kind for a research without material', async () => {
    await expect(
      sut.execute({ projectId: project.id.toValue(), research: ResearchName.X }),
    ).resolves.toEqual([])
  })

  it('refuses a project that does not exist', async () => {
    await expect(
      sut.execute({ projectId: createID().toValue(), research: ResearchName.YOUTUBE }),
    ).rejects.toMatchObject({ response: { code: 'PROJECT_NOT_FOUND' } })
  })
})
