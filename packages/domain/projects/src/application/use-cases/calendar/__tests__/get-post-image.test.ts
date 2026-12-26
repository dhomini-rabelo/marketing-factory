import { beforeEach, describe, expect, it } from 'vitest'
import { createID } from '@domain/base'
import { makeProject } from '@domain/projects/application/__tests__/factories/project'
import { InMemoryPostImageRepository } from '@domain/projects/application/__tests__/repositories/post-image'
import { InMemoryProjectRepository } from '@domain/projects/application/__tests__/repositories/project'
import { GetCalendarPostImageUseCase } from '@domain/projects/application/use-cases/calendar/get-post-image/get-post-image'

describe('GetCalendarPostImageUseCase', () => {
  let projectRepository: InMemoryProjectRepository
  let postImageRepository: InMemoryPostImageRepository
  let sut: GetCalendarPostImageUseCase
  let projectId: string

  beforeEach(async () => {
    projectRepository = new InMemoryProjectRepository()
    postImageRepository = new InMemoryPostImageRepository()
    sut = new GetCalendarPostImageUseCase({ project: projectRepository, postImage: postImageRepository })
    const project = makeProject()
    await projectRepository.create(project)
    projectId = project.id.toValue()
    await postImageRepository.save({
      projectId: project.id,
      date: '2026-12-10',
      title: 'Como fazer ata',
      slot: 2,
      mime: 'image/jpeg',
      data: new Uint8Array([7, 8]),
      updatedAt: new Date(),
    })
  })

  it('returns the mime and the bytes saved for the slot', async () => {
    const result = await sut.execute({ projectId, date: '2026-12-10', title: 'Como fazer ata', slot: 2 })

    expect(result).toEqual({ mime: 'image/jpeg', data: new Uint8Array([7, 8]) })
  })

  it('refuses a slot, date or title without image with IMAGE_NOT_FOUND', async () => {
    const base = { projectId, date: '2026-12-10', title: 'Como fazer ata', slot: 2 }

    await expect(sut.execute({ ...base, slot: 3 })).rejects.toMatchObject({ response: { code: 'IMAGE_NOT_FOUND' } })
    await expect(sut.execute({ ...base, date: '2026-12-11' })).rejects.toMatchObject({
      response: { code: 'IMAGE_NOT_FOUND' },
    })
    await expect(sut.execute({ ...base, title: 'Outro' })).rejects.toMatchObject({
      response: { code: 'IMAGE_NOT_FOUND' },
    })
  })

  it('refuses an unknown project', async () => {
    const failure = sut.execute({ projectId: createID().toValue(), date: '2026-12-10', title: 'x', slot: 1 })

    await expect(failure).rejects.toMatchObject({ response: { code: 'PROJECT_NOT_FOUND' } })
  })
})
