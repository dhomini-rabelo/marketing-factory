import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest'
import type { ErrorBody } from '@infra/http/middlewares/error-handler'
import type { DocumentHttp } from '@infra/http/presenters/document-presenter'
import type { ProjectHttp } from '@infra/http/presenters/project-presenter'
import { createTestApp, TestApp } from '@infra/http/__tests__/utils/create-test-app'
import { sendJson } from '@infra/http/__tests__/utils/http-client'

const CALENDAR_BODY = [
  'Gerado em: 2026-12-06',
  '',
  '| data | título | consulta principal | intenção | tipo | motivo | notícia |',
  '|---|---|---|---|---|---|---|',
  '| 2026-12-10 | Como fazer ata | ata | aprender | conteúdo novo | tema | — |',
  '| 2026-12-15 | Modelo de pauta | pauta | aprender | atualização | tema | — |',
].join('\n')

describe('calendar post status route', () => {
  let app: TestApp
  let projectId: string

  beforeAll(async () => {
    app = await createTestApp()
  })

  afterAll(async () => {
    await app.dispose()
  })

  beforeEach(async () => {
    app.database.exec('DELETE FROM documents; DELETE FROM projects')

    const project = await sendJson<ProjectHttp>({
      baseUrl: app.baseUrl,
      method: 'POST',
      path: '/projects',
      body: { name: 'Demo', platform: 'web', phase: 'no_customers', description: 'Projeto' },
    })
    projectId = project.body.id
  })

  function saveCalendar() {
    return sendJson({
      baseUrl: app.baseUrl,
      method: 'PUT',
      path: `/projects/${projectId}/documents`,
      body: { title: 'Calendário de posts', description: 'Dezembro', body: CALENDAR_BODY },
    })
  }

  function markPost(body: unknown) {
    return sendJson<{ date: string; title: string; generated: boolean } & ErrorBody>({
      baseUrl: app.baseUrl,
      method: 'PATCH',
      path: `/projects/${projectId}/calendar/post-status`,
      body,
    })
  }

  function readCalendar() {
    return sendJson<DocumentHttp>({
      baseUrl: app.baseUrl,
      method: 'GET',
      path: `/projects/${projectId}/documents/calendario-de-posts`,
    })
  }

  it('marks a post as generated with 200, and the calendar document shows it', async () => {
    await saveCalendar()

    const result = await markPost({ date: '2026-12-10', title: 'Como fazer ata', generated: true })
    const calendar = await readCalendar()

    expect(result.status).toBe(200)
    expect(result.body).toEqual({ date: '2026-12-10', title: 'Como fazer ata', generated: true })
    expect(calendar.body.body).toContain('| 2026-12-10 | Como fazer ata | ata | aprender | conteúdo novo | tema | — | gerado |')
    expect(calendar.body.body).toContain('| 2026-12-15 | Modelo de pauta | pauta | aprender | atualização | tema | — | não gerado |')
    expect(calendar.body.description).toBe('Dezembro')
  })

  it('undoes the mark with generated false', async () => {
    await saveCalendar()
    await markPost({ date: '2026-12-10', title: 'Como fazer ata', generated: true })

    await markPost({ date: '2026-12-10', title: 'Como fazer ata', generated: false })
    const calendar = await readCalendar()

    expect(calendar.body.body).toContain('| 2026-12-10 | Como fazer ata | ata | aprender | conteúdo novo | tema | — | não gerado |')
  })

  it('refuses a post that is not in the calendar with 404 CALENDAR_POST_NOT_FOUND', async () => {
    await saveCalendar()

    const result = await markPost({ date: '2026-12-11', title: 'Outro', generated: true })

    expect(result.status).toBe(404)
    expect(result.body.error.code).toBe('CALENDAR_POST_NOT_FOUND')
    expect(result.body.error.message).toContain('2026-12-11')
    expect(result.body.error.message).toContain('Outro')
  })

  it('refuses with 404 DOCUMENT_NOT_FOUND when the project has no calendar yet', async () => {
    const result = await markPost({ date: '2026-12-10', title: 'Como fazer ata', generated: true })

    expect(result.status).toBe(404)
    expect(result.body.error.code).toBe('DOCUMENT_NOT_FOUND')
  })

  it('refuses a body with a bad date, no title or a non-boolean flag with 400 and the fields', async () => {
    await saveCalendar()

    const result = await markPost({ date: '10/12', generated: 'sim' })

    expect(result.status).toBe(400)
    expect(result.body.error.code).toBe('VALIDATION_ERROR')
    expect(result.body.error.fields?.map((field) => field.field).sort()).toEqual(['date', 'generated', 'title'])
  })

  it('refuses an unknown project with 404 PROJECT_NOT_FOUND', async () => {
    const result = await sendJson<ErrorBody>({
      baseUrl: app.baseUrl,
      method: 'PATCH',
      path: '/projects/inexistente/calendar/post-status',
      body: { date: '2026-12-10', title: 'x', generated: true },
    })

    expect(result.status).toBe(404)
    expect(result.body.error.code).toBe('PROJECT_NOT_FOUND')
  })
})
