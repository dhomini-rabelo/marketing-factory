import { beforeEach, describe, expect, it } from 'vitest'
import { DangerErrors, DomainError } from '@domain/base'
import { makeDocument } from '@domain/projects/application/__tests__/factories/document'
import { makeProject } from '@domain/projects/application/__tests__/factories/project'
import { InMemoryCalendarPostRepository } from '@domain/projects/application/__tests__/repositories/calendar-post'
import { InMemoryDocumentRepository } from '@domain/projects/application/__tests__/repositories/document'
import { InMemoryProjectRepository } from '@domain/projects/application/__tests__/repositories/project'
import { some } from '@domain/projects/application/__tests__/utils/some'
import {
  CALENDAR_DOCUMENT_TITLE,
  CALENDAR_POST_NOT_FOUND,
  MarkCalendarPostUseCase,
} from '@domain/projects/application/use-cases/calendar/mark-calendar-post/mark-calendar-post'

const OLD_BODY = [
  'Gerado em: 2026-12-06',
  '',
  '| data | título | consulta principal | intenção | tipo | motivo | notícia |',
  '|---|---|---|---|---|---|---|',
  '| 2026-12-10 | Como fazer ata | ata | aprender | conteúdo novo | tema | — |',
  '| 2026-12-15 | Modelo de pauta | pauta | aprender | atualização | tema | — |',
  '',
  '## Fontes',
  '- Projeto',
].join('\n')

describe('MarkCalendarPostUseCase', () => {
  let projectRepository: InMemoryProjectRepository
  let documentRepository: InMemoryDocumentRepository
  let calendarPostRepository: InMemoryCalendarPostRepository
  let sut: MarkCalendarPostUseCase
  let projectId: string

  beforeEach(async () => {
    projectRepository = new InMemoryProjectRepository()
    documentRepository = new InMemoryDocumentRepository()
    calendarPostRepository = new InMemoryCalendarPostRepository()
    sut = new MarkCalendarPostUseCase({
      project: projectRepository,
      document: documentRepository,
      calendarPost: calendarPostRepository,
    })
    const project = makeProject()
    await projectRepository.create(project)
    projectId = project.id.toValue()
  })

  async function saveCalendar(body: string) {
    const calendar = makeDocument({
      projectId: projectRepository.items[0].id,
      title: CALENDAR_DOCUMENT_TITLE,
      body,
    })
    await documentRepository.saveByTitle(calendar)
  }

  function readBody(): string {
    return documentRepository.items[0].props.body
  }

  it('adds the status column to a calendar without it and marks only the chosen post', async () => {
    await saveCalendar(OLD_BODY)

    const result = await sut.execute({
      projectId,
      date: '2026-12-10',
      title: 'Como fazer ata',
      generated: true,
    })

    expect(result).toEqual({ date: '2026-12-10', title: 'Como fazer ata', generated: true })
    expect(readBody()).toContain('| data | título | consulta principal | intenção | tipo | motivo | notícia | status |')
    expect(readBody()).toContain('| --- | --- | --- | --- | --- | --- | --- | --- |')
    expect(readBody()).toContain('| 2026-12-10 | Como fazer ata | ata | aprender | conteúdo novo | tema | — | gerado |')
    expect(readBody()).toContain('| 2026-12-15 | Modelo de pauta | pauta | aprender | atualização | tema | — | não gerado |')
    expect(readBody()).toContain('## Fontes\n- Projeto')
  })

  it('undoes the status of a post that was generated', async () => {
    await saveCalendar(OLD_BODY)
    const post = { projectId, date: '2026-12-10', title: 'Como fazer ata' }

    await sut.execute({ ...post, generated: true })
    await sut.execute({ ...post, generated: false })

    expect(readBody()).toContain('| 2026-12-10 | Como fazer ata | ata | aprender | conteúdo novo | tema | — | não gerado |')
  })

  it('keeps the other posts status when the calendar already has the column', async () => {
    await saveCalendar(OLD_BODY)

    await sut.execute({ projectId, date: '2026-12-10', title: 'Como fazer ata', generated: true })
    await sut.execute({ projectId, date: '2026-12-15', title: 'Modelo de pauta', generated: true })

    expect(readBody()).toContain('Como fazer ata | ata | aprender | conteúdo novo | tema | — | gerado |')
    expect(readBody()).toContain('Modelo de pauta | pauta | aprender | atualização | tema | — | gerado |')
    expect(readBody().match(/\| status \|/g)).toHaveLength(1)
  })

  it('works with the old table that has the channel column', async () => {
    await saveCalendar(
      [
        'Gerado em: 2026-12-06',
        '| data | canal | título | consulta principal | intenção | tipo | motivo | notícia |',
        '|---|---|---|---|---|---|---|---|',
        '| 2026-12-10 | blog | Como fazer ata | ata | aprender | conteúdo novo | tema | — |',
      ].join('\n'),
    )

    await sut.execute({ projectId, date: '2026-12-10', title: 'Como fazer ata', generated: true })

    expect(readBody()).toContain('| 2026-12-10 | blog | Como fazer ata | ata | aprender | conteúdo novo | tema | — | gerado |')
  })

  it('refuses a post that is not in the calendar and leaves the body untouched', async () => {
    await saveCalendar(OLD_BODY)

    const failure = sut.execute({ projectId, date: '2026-12-11', title: 'Outro', generated: true })

    await expect(failure).rejects.toMatchObject({
      response: {
        code: CALENDAR_POST_NOT_FOUND,
        errorType: DangerErrors.NOT_FOUND,
        variables: ['2026-12-11', 'Outro'],
      },
    })
    expect(readBody()).toBe(OLD_BODY)
  })

  it('refuses a calendar body without the table', async () => {
    await saveCalendar('Texto livre sem tabela')

    const failure = sut.execute({ projectId, date: '2026-12-10', title: 'Como fazer ata', generated: true })

    await expect(failure).rejects.toBeInstanceOf(DomainError)
    expect(readBody()).toBe('Texto livre sem tabela')
  })

  it('refuses a project without calendar document', async () => {
    const failure = sut.execute({ projectId, date: '2026-12-10', title: 'Como fazer ata', generated: true })

    await expect(failure).rejects.toMatchObject({ response: { code: 'DOCUMENT_NOT_FOUND' } })
  })

  it('refuses an unknown project', async () => {
    const failure = sut.execute({ projectId: some.string(), date: '2026-12-10', title: 'x', generated: true })

    await expect(failure).rejects.toMatchObject({ response: { code: 'PROJECT_NOT_FOUND' } })
  })

  describe('post content', () => {
    const post = { date: '2026-12-10', title: 'Como fazer ata' }

    it('saves the content with the status when content is sent', async () => {
      await saveCalendar(OLD_BODY)

      await sut.execute({ projectId, ...post, generated: true, content: '# Como fazer ata\n\nTexto' })

      expect(calendarPostRepository.items).toHaveLength(1)
      expect(calendarPostRepository.items[0]).toMatchObject({ ...post, content: '# Como fazer ata\n\nTexto' })
      expect(calendarPostRepository.items[0].projectId.toValue()).toBe(projectId)
      expect(readBody()).toContain('Como fazer ata | ata | aprender | conteúdo novo | tema | — | gerado |')
    })

    it('replaces the saved content when the same post is sent again', async () => {
      await saveCalendar(OLD_BODY)

      await sut.execute({ projectId, ...post, generated: true, content: 'first' })
      await sut.execute({ projectId, ...post, generated: true, content: 'second' })

      expect(calendarPostRepository.items.map((item) => item.content)).toEqual(['second'])
    })

    it('keeps the saved content when the status changes without content', async () => {
      await saveCalendar(OLD_BODY)
      await sut.execute({ projectId, ...post, generated: true, content: 'texto salvo' })

      await sut.execute({ projectId, ...post, generated: true })

      expect(calendarPostRepository.items.map((item) => item.content)).toEqual(['texto salvo'])
    })

    it('keeps the saved content when the post is marked as not generated', async () => {
      await saveCalendar(OLD_BODY)
      await sut.execute({ projectId, ...post, generated: true, content: 'texto salvo' })

      await sut.execute({ projectId, ...post, generated: false })

      expect(calendarPostRepository.items.map((item) => item.content)).toEqual(['texto salvo'])
      expect(readBody()).toContain('Como fazer ata | ata | aprender | conteúdo novo | tema | — | não gerado |')
    })

    it('does not save anything when the post is not in the calendar', async () => {
      await saveCalendar(OLD_BODY)

      const failure = sut.execute({ projectId, date: '2026-12-11', title: 'Outro', generated: true, content: 'texto' })

      await expect(failure).rejects.toMatchObject({ response: { code: CALENDAR_POST_NOT_FOUND } })
      expect(calendarPostRepository.items).toEqual([])
    })
  })
})
