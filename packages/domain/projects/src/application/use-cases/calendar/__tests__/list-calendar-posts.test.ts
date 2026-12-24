import { beforeEach, describe, expect, it } from 'vitest'
import { createID } from '@domain/base'
import { makeProject } from '@domain/projects/application/__tests__/factories/project'
import { InMemoryCalendarPostRepository } from '@domain/projects/application/__tests__/repositories/calendar-post'
import { InMemoryPostImageRepository } from '@domain/projects/application/__tests__/repositories/post-image'
import { InMemoryProjectRepository } from '@domain/projects/application/__tests__/repositories/project'
import { ListCalendarPostsUseCase } from '@domain/projects/application/use-cases/calendar/list-calendar-posts/list-calendar-posts'

describe('ListCalendarPostsUseCase', () => {
  let projectRepository: InMemoryProjectRepository
  let calendarPostRepository: InMemoryCalendarPostRepository
  let postImageRepository: InMemoryPostImageRepository
  let sut: ListCalendarPostsUseCase

  beforeEach(() => {
    projectRepository = new InMemoryProjectRepository()
    calendarPostRepository = new InMemoryCalendarPostRepository()
    postImageRepository = new InMemoryPostImageRepository()
    sut = new ListCalendarPostsUseCase({
      project: projectRepository,
      calendarPost: calendarPostRepository,
      postImage: postImageRepository,
    })
  })

  it('returns an empty list for a project without saved posts', async () => {
    const project = makeProject()
    await projectRepository.create(project)

    const result = await sut.execute({ projectId: project.id.toValue() })

    expect(result).toEqual([])
  })

  it('returns only the posts of the project, ordered by date', async () => {
    const project = makeProject()
    await projectRepository.create(project)
    const updatedAt = new Date()
    await calendarPostRepository.save({ projectId: project.id, date: '2026-12-15', title: 'B', content: 'b', updatedAt })
    await calendarPostRepository.save({ projectId: project.id, date: '2026-12-10', title: 'A', content: 'a', updatedAt })
    await calendarPostRepository.save({ projectId: createID(), date: '2026-12-01', title: 'X', content: 'x', updatedAt })

    const result = await sut.execute({ projectId: project.id.toValue() })

    expect(result.map((post) => post.title)).toEqual(['A', 'B'])
  })

  it('attaches the images of each post, without the bytes, and an empty list when it has none', async () => {
    const project = makeProject()
    await projectRepository.create(project)
    const updatedAt = new Date()
    await calendarPostRepository.save({ projectId: project.id, date: '2026-12-10', title: 'A', content: 'a', updatedAt })
    await calendarPostRepository.save({ projectId: project.id, date: '2026-12-15', title: 'B', content: 'b', updatedAt })
    const image = { projectId: project.id, date: '2026-12-10', title: 'A', mime: 'image/png', updatedAt }
    await postImageRepository.save({ ...image, slot: 2, data: new Uint8Array(7) })
    await postImageRepository.save({ ...image, slot: 1, data: new Uint8Array(3) })
    await postImageRepository.save({ ...image, projectId: createID(), slot: 3, data: new Uint8Array(1) })

    const result = await sut.execute({ projectId: project.id.toValue() })

    expect(result[0].images).toEqual([
      { projectId: project.id, date: '2026-12-10', title: 'A', slot: 1, mime: 'image/png', size: 3 },
      { projectId: project.id, date: '2026-12-10', title: 'A', slot: 2, mime: 'image/png', size: 7 },
    ])
    expect(result[1].images).toEqual([])
  })

  it('refuses an unknown project', async () => {
    const failure = sut.execute({ projectId: createID().toValue() })

    await expect(failure).rejects.toMatchObject({ response: { code: 'PROJECT_NOT_FOUND' } })
  })
})
