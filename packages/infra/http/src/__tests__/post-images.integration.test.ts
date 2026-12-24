import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest'
import type { ErrorBody } from '@infra/http/middlewares/error-handler'
import type { CalendarPostHttp } from '@infra/http/presenters/calendar-post-presenter'
import type { ProjectHttp } from '@infra/http/presenters/project-presenter'
import { createTestApp, TestApp } from '@infra/http/__tests__/utils/create-test-app'
import { sendJson } from '@infra/http/__tests__/utils/http-client'

const CALENDAR_BODY = [
  '| data | título | consulta principal |',
  '|---|---|---|',
  '| 2026-12-10 | Como fazer ata | ata |',
  '| 2026-12-15 | Modelo de pauta | pauta |',
].join('\n')

const PNG_BYTES = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x00, 0xff, 0x0d, 0x0a])
const FIVE_MEGABYTES = 5 * 1024 * 1024

describe('calendar post images routes', () => {
  let app: TestApp
  let projectId: string

  beforeAll(async () => {
    app = await createTestApp()
  })

  afterAll(async () => {
    await app.dispose()
  })

  beforeEach(async () => {
    app.database.exec('DELETE FROM post_images; DELETE FROM calendar_posts; DELETE FROM documents; DELETE FROM projects')

    const project = await sendJson<ProjectHttp>({
      baseUrl: app.baseUrl,
      method: 'POST',
      path: '/projects',
      body: { name: 'Demo', platform: 'web', phase: 'no_customers', description: 'Projeto' },
    })
    projectId = project.body.id
  })

  async function saveCalendar() {
    await sendJson({
      baseUrl: app.baseUrl,
      method: 'PUT',
      path: `/projects/${projectId}/documents`,
      body: { title: 'Calendário de posts', description: 'Dezembro', body: CALENDAR_BODY },
    })
  }

  function buildQuery(overrides: Record<string, string> = {}): string {
    const params = new URLSearchParams({ date: '2026-12-10', title: 'Como fazer ata', slot: '1', ...overrides })

    return `?${params.toString()}`
  }

  async function upload(input: { query?: Record<string, string>; contentType?: string; body?: Buffer; project?: string }) {
    const response = await fetch(
      `${app.baseUrl}/projects/${input.project ?? projectId}/calendar/post-images${buildQuery(input.query)}`,
      {
        method: 'POST',
        headers: { 'Content-Type': input.contentType ?? 'image/png' },
        body: input.body ?? PNG_BYTES,
      },
    )

    return { status: response.status, body: (await response.json()) as Record<string, unknown> & ErrorBody }
  }

  function download(query: Record<string, string> = {}) {
    return fetch(`${app.baseUrl}/projects/${projectId}/calendar/post-images${buildQuery(query)}`)
  }

  it('saves the file with 201 and answers slot, mime and size, then returns the same bytes with the saved Content-Type', async () => {
    await saveCalendar()

    const saved = await upload({})
    const downloaded = await download()

    expect(saved.status).toBe(201)
    expect(saved.body).toEqual({ slot: 1, mime: 'image/png', size: PNG_BYTES.length })
    expect(downloaded.status).toBe(200)
    expect(downloaded.headers.get('content-type')).toBe('image/png')
    expect(Buffer.from(await downloaded.arrayBuffer())).toEqual(PNG_BYTES)
  })

  it('replaces the same slot with the new file and mime', async () => {
    await saveCalendar()
    await upload({})

    const replaced = await upload({ contentType: 'image/webp; charset=binary', body: Buffer.from([1, 2]) })
    const downloaded = await download()

    expect(replaced.status).toBe(201)
    expect(replaced.body).toEqual({ slot: 1, mime: 'image/webp', size: 2 })
    expect(downloaded.headers.get('content-type')).toBe('image/webp')
    expect(Buffer.from(await downloaded.arrayBuffer())).toEqual(Buffer.from([1, 2]))
  })

  it('accepts a title with accents and spaces from the query', async () => {
    await saveCalendar()

    const saved = await upload({ query: { date: '2026-12-15', title: 'Modelo de pauta' } })

    expect(saved.status).toBe(201)
  })

  it('lists the images of each post with slot, mime and size, and an empty list for posts without image', async () => {
    await saveCalendar()
    for (const [date, title] of [
      ['2026-12-10', 'Como fazer ata'],
      ['2026-12-15', 'Modelo de pauta'],
    ]) {
      await sendJson({
        baseUrl: app.baseUrl,
        method: 'PATCH',
        path: `/projects/${projectId}/calendar/post-status`,
        body: { date, title, generated: true, content: `texto ${title}` },
      })
    }
    await upload({ query: { slot: '2' } })
    await upload({ query: { slot: '1' }, body: Buffer.from([1, 2, 3]), contentType: 'image/jpeg' })

    const listed = await sendJson<{ posts: CalendarPostHttp[] }>({
      baseUrl: app.baseUrl,
      method: 'GET',
      path: `/projects/${projectId}/calendar/posts`,
    })

    expect(listed.body.posts[0].images).toEqual([
      { slot: 1, mime: 'image/jpeg', size: 3 },
      { slot: 2, mime: 'image/png', size: PNG_BYTES.length },
    ])
    expect(listed.body.posts[1].images).toEqual([])
  })

  it('refuses an unknown project with 404 PROJECT_NOT_FOUND', async () => {
    const result = await upload({ project: 'inexistente' })

    expect(result.status).toBe(404)
    expect(result.body.error.code).toBe('PROJECT_NOT_FOUND')
  })

  it('refuses a post that is not in the calendar with 404 CALENDAR_POST_NOT_FOUND', async () => {
    await saveCalendar()

    const result = await upload({ query: { title: 'Outro' } })

    expect(result.status).toBe(404)
    expect(result.body.error.code).toBe('CALENDAR_POST_NOT_FOUND')
  })

  it.each([
    ['slot 0', { query: { slot: '0' } }, 'slot'],
    ['slot 5', { query: { slot: '5' } }, 'slot'],
    ['slot not a number', { query: { slot: 'a' } }, 'slot'],
    ['bad date', { query: { date: '10/12' } }, 'date'],
    ['mime gif', { contentType: 'image/gif' }, 'file'],
    ['mime json', { contentType: 'application/json', body: Buffer.from('{}') }, 'file'],
    ['empty file', { body: Buffer.alloc(0) }, 'file'],
  ])('refuses %s with 400 VALIDATION_ERROR on the field', async (_name, input, field) => {
    await saveCalendar()

    const result = await upload(input)

    expect(result.status).toBe(400)
    expect(result.body.error.code).toBe('VALIDATION_ERROR')
    expect(result.body.error.fields?.map((item) => item.field)).toContain(field)
  })

  it('accepts a file of exactly 5 MB and refuses one byte above, and a much larger one, with 400 on file', async () => {
    await saveCalendar()

    const accepted = await upload({ body: Buffer.alloc(FIVE_MEGABYTES) })
    const above = await upload({ body: Buffer.alloc(FIVE_MEGABYTES + 1) })
    const muchLarger = await upload({ body: Buffer.alloc(FIVE_MEGABYTES * 2) })

    expect(accepted.status).toBe(201)
    expect(above.status).toBe(400)
    expect(above.body.error.fields).toEqual([
      { field: 'file', code: 'TOO_LARGE', message: 'file must have at most 5 MB' },
    ])
    expect(muchLarger.status).toBe(400)
    expect(muchLarger.body.error.fields?.[0].code).toBe('TOO_LARGE')
  })

  it('answers 404 IMAGE_NOT_FOUND for a slot without image and for an unknown project', async () => {
    await saveCalendar()
    await upload({})

    const emptySlot = await download({ slot: '2' })
    const unknownProject = await fetch(`${app.baseUrl}/projects/inexistente/calendar/post-images${buildQuery()}`)

    expect(emptySlot.status).toBe(404)
    expect(((await emptySlot.json()) as ErrorBody).error.code).toBe('IMAGE_NOT_FOUND')
    expect(unknownProject.status).toBe(404)
    expect(((await unknownProject.json()) as ErrorBody).error.code).toBe('PROJECT_NOT_FOUND')
  })

  it('refuses the download with a query missing the title with 400', async () => {
    const response = await fetch(`${app.baseUrl}/projects/${projectId}/calendar/post-images?date=2026-12-10&slot=1`)

    expect(response.status).toBe(400)
  })
})
