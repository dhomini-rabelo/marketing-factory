import { beforeEach, describe, expect, it } from 'vitest'
import { makeDocument } from '@domain/projects/application/__tests__/factories/document'
import { makeProject } from '@domain/projects/application/__tests__/factories/project'
import { InMemoryDocumentRepository } from '@domain/projects/application/__tests__/repositories/document'
import { InMemoryPostImageRepository } from '@domain/projects/application/__tests__/repositories/post-image'
import { InMemoryProjectRepository } from '@domain/projects/application/__tests__/repositories/project'
import { CALENDAR_DOCUMENT_TITLE } from '@domain/projects/application/use-cases/calendar/mark-calendar-post/mark-calendar-post'
import { SaveCalendarPostImageUseCase } from '@domain/projects/application/use-cases/calendar/save-post-image/save-post-image'
import { POST_IMAGE_MAX_BYTES } from '@domain/projects/application/validation/post-image'

const CALENDAR_BODY = [
  '| data | título | status |',
  '|---|---|---|',
  '| 2026-12-10 | Como fazer ata | não gerado |',
].join('\n')

describe('SaveCalendarPostImageUseCase', () => {
  let projectRepository: InMemoryProjectRepository
  let documentRepository: InMemoryDocumentRepository
  let postImageRepository: InMemoryPostImageRepository
  let sut: SaveCalendarPostImageUseCase
  let projectId: string

  beforeEach(async () => {
    projectRepository = new InMemoryProjectRepository()
    documentRepository = new InMemoryDocumentRepository()
    postImageRepository = new InMemoryPostImageRepository()
    sut = new SaveCalendarPostImageUseCase({
      project: projectRepository,
      document: documentRepository,
      postImage: postImageRepository,
    })
    const project = makeProject()
    await projectRepository.create(project)
    projectId = project.id.toValue()
    await documentRepository.saveByTitle(
      makeDocument({ projectId: project.id, title: CALENDAR_DOCUMENT_TITLE, body: CALENDAR_BODY }),
    )
  })

  function save(overrides: Partial<Parameters<SaveCalendarPostImageUseCase['execute']>[0]> = {}) {
    return sut.execute({
      projectId,
      date: '2026-12-10',
      title: 'Como fazer ata',
      slot: 1,
      mime: 'image/png',
      data: new Uint8Array([1, 2, 3]),
      ...overrides,
    })
  }

  it('saves the file for the post slot and answers slot, mime and size', async () => {
    const result = await save()

    expect(result).toEqual({ slot: 1, mime: 'image/png', size: 3 })
    expect(postImageRepository.items).toHaveLength(1)
    expect(postImageRepository.items[0]).toMatchObject({ date: '2026-12-10', title: 'Como fazer ata', slot: 1 })
  })

  it('replaces the file when the same slot is saved again, keeping other slots', async () => {
    await save({ slot: 1 })
    await save({ slot: 2 })

    await save({ slot: 1, mime: 'image/webp', data: new Uint8Array([9, 9]) })

    expect(postImageRepository.items).toHaveLength(2)
    expect(postImageRepository.items.find((item) => item.slot === 1)).toMatchObject({
      mime: 'image/webp',
      data: new Uint8Array([9, 9]),
    })
  })

  it('refuses a post that is not in the calendar table with CALENDAR_POST_NOT_FOUND', async () => {
    const failure = save({ title: 'Outro' })

    await expect(failure).rejects.toMatchObject({ response: { code: 'CALENDAR_POST_NOT_FOUND' } })
  })

  it('refuses an unknown project and a project without calendar', async () => {
    const other = makeProject()
    await projectRepository.create(other)

    await expect(save({ projectId: other.id.toValue() })).rejects.toMatchObject({
      response: { code: 'DOCUMENT_NOT_FOUND' },
    })
    await expect(save({ projectId: makeProject().id.toValue() })).rejects.toMatchObject({
      response: { code: 'PROJECT_NOT_FOUND' },
    })
  })

  it.each([0, 5, 1.5])('refuses the slot %s', async (slot) => {
    await expect(save({ slot })).rejects.toMatchObject({ fields: [{ field: 'slot', code: 'INVALID_OPTION' }] })
  })

  it('refuses a mime that is not png, jpeg or webp', async () => {
    await expect(save({ mime: 'image/gif' })).rejects.toMatchObject({
      fields: [{ field: 'file', code: 'INVALID_OPTION' }],
    })
  })

  it('refuses an empty file and a file above the limit, and accepts exactly the limit', async () => {
    await expect(save({ data: new Uint8Array(0) })).rejects.toMatchObject({
      fields: [{ field: 'file', code: 'REQUIRED' }],
    })
    await expect(save({ data: new Uint8Array(POST_IMAGE_MAX_BYTES + 1) })).rejects.toMatchObject({
      fields: [{ field: 'file', code: 'TOO_LARGE' }],
    })
    await expect(save({ data: new Uint8Array(POST_IMAGE_MAX_BYTES) })).resolves.toMatchObject({
      size: POST_IMAGE_MAX_BYTES,
    })
  })
})
