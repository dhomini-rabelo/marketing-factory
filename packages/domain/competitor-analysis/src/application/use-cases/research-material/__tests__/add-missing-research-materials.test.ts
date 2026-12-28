import { beforeEach, describe, expect, it } from 'vitest'
import { createID } from '@domain/base'
import { makeProject } from '@domain/competitor-analysis/application/__tests__/factories/project'
import { makeResearchMaterialItem } from '@domain/competitor-analysis/application/__tests__/factories/research-material'
import { InMemoryProjectRepository } from '@domain/competitor-analysis/application/__tests__/repositories/project'
import { InMemoryResearchMaterialRepository } from '@domain/competitor-analysis/application/__tests__/repositories/research-material'
import { AddMissingResearchMaterialsUseCase } from '@domain/competitor-analysis/application/use-cases/research-material/add-missing-research-materials'
import {
  ResearchMaterialKind,
  ResearchName,
} from '@domain/competitor-analysis/enterprise/entities/research-material'
import { Project } from '@domain/projects'

describe('AddMissingResearchMaterialsUseCase', () => {
  let researchMaterialRepository: InMemoryResearchMaterialRepository
  let project: Project
  let sut: AddMissingResearchMaterialsUseCase

  beforeEach(() => {
    const projectRepository = new InMemoryProjectRepository()
    researchMaterialRepository = new InMemoryResearchMaterialRepository()
    project = makeProject()
    projectRepository.items.push(project)
    sut = new AddMissingResearchMaterialsUseCase({
      project: projectRepository,
      researchMaterial: researchMaterialRepository,
    })
  })

  const video = { ...makeResearchMaterialItem(), research: ResearchName.YOUTUBE }
  const post = {
    ...makeResearchMaterialItem({ kind: ResearchMaterialKind.POST, itemKey: 'post' }),
    research: ResearchName.REDDIT,
  }

  it('adds the items of more than one research and nothing the second time', async () => {
    const payload = { projectId: project.id.toValue(), items: [video, post] }

    await expect(sut.execute(payload)).resolves.toEqual({ added: 2, alreadySaved: 0, conflicts: [] })
    await expect(sut.execute(payload)).resolves.toEqual({ added: 0, alreadySaved: 2, conflicts: [] })
    expect(researchMaterialRepository.items).toHaveLength(2)
  })

  it('refuses the whole batch on a conflict and names the saved row without its key', async () => {
    await sut.execute({ projectId: project.id.toValue(), items: [video] })
    const savedId = researchMaterialRepository.items[0].id.toValue()

    await expect(
      sut.execute({
        projectId: project.id.toValue(),
        items: [post, { ...video, link: 'https://www.youtube.com/watch?v=other' }],
      }),
    ).rejects.toMatchObject({
      response: {
        code: 'RESEARCH_MATERIAL_CONFLICT',
        errorType: 'DATA_INTEGRITY',
        variables: [`youtube/transcript/${savedId}`],
      },
    })
    expect(researchMaterialRepository.items.map((item) => item.props.link)).toEqual([video.link])
  })

  it('refuses a project that does not exist', async () => {
    await expect(
      sut.execute({ projectId: createID().toValue(), items: [video] }),
    ).rejects.toMatchObject({ response: { code: 'PROJECT_NOT_FOUND' } })
    expect(researchMaterialRepository.items).toEqual([])
  })
})
