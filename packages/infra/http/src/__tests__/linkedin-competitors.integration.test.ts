import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest'
import type { ErrorBody } from '@infra/http/middlewares/error-handler'
import type {
  LinkedinCompetitorHttp,
  LinkedinCompetitorSummaryHttp,
} from '@infra/http/presenters/linkedin-competitor-presenter'
import type { ProjectHttp } from '@infra/http/presenters/project-presenter'
import { createTestApp, TestApp } from '@infra/http/__tests__/utils/create-test-app'
import { sendJson } from '@infra/http/__tests__/utils/http-client'

const EXAMPLE_PATH = join(
  __dirname,
  '..',
  '..',
  '..',
  '..',
  '..',
  'docs',
  'pesquisa-linkedin',
  'exemplo',
  'app-posts-exemplo.json',
)
const example = JSON.parse(readFileSync(EXAMPLE_PATH, 'utf8')) as LinkedinCompetitorHttp

const validProject = {
  name: 'Demo',
  platform: 'web',
  phase: 'no_customers',
  description: 'Projeto de demonstração',
}

function buildCompetitor(name: string) {
  return {
    name,
    role: 'main',
    marketFocus: 'Pesquisa',
    services: 'Estudos',
    features: 'Posts',
    audience: 'Times',
    rationale: 'Aparece no LinkedIn',
    url: `https://${name.toLowerCase().replace(' ', '-')}.example`,
  }
}

describe('linkedin competitors routes', () => {
  let app: TestApp
  let projectId: string

  beforeAll(async () => {
    app = await createTestApp()
  })

  afterAll(async () => {
    await app.dispose()
  })

  beforeEach(async () => {
    app.database.exec(
      'DELETE FROM linkedin_competitors; DELETE FROM channel_findings; DELETE FROM channel_analyses; DELETE FROM competitors; DELETE FROM competitor_approvals; DELETE FROM documents; DELETE FROM projects',
    )
    const project = await sendJson<ProjectHttp>({
      baseUrl: app.baseUrl,
      method: 'POST',
      path: '/projects',
      body: validProject,
    })
    projectId = project.body.id
    await sendJson({
      baseUrl: app.baseUrl,
      method: 'PUT',
      path: `/projects/${projectId}/competitors`,
      body: { competitors: ['Alfa Pesquisa', 'Beta Insights'].map(buildCompetitor) },
    })
  })

  function path(name = 'Alfa Pesquisa') {
    return `/projects/${projectId}/channels/linkedin/competitors/${encodeURIComponent(name)}`
  }

  function put(body: unknown, name?: string) {
    return sendJson<LinkedinCompetitorHttp & ErrorBody>({
      baseUrl: app.baseUrl,
      method: 'PUT',
      path: path(name),
      body,
    })
  }

  function get(name?: string) {
    return sendJson<LinkedinCompetitorHttp & ErrorBody>({
      baseUrl: app.baseUrl,
      method: 'GET',
      path: path(name),
    })
  }

  it('answers 404 before the first save and accepts the example file as is', async () => {
    const before = await get()
    expect(before.status).toBe(404)
    expect(before.body.error.code).toBe('LINKEDIN_POSTS_NOT_FOUND')

    const saved = await put(example)
    expect(saved.status).toBe(201)

    const read = await get()
    expect(read.status).toBe(200)
    expect(read.body).toEqual({ ...example, name: 'Alfa Pesquisa', normalizedName: expect.any(String) })
  })

  it('accepts 50 long posts and replaces only the saved competitor on the second save', async () => {
    const longPosts = Array.from({ length: 50 }, (_, position) => ({
      ...example.posts[0],
      text: 'a'.repeat(1500),
      url: `https://www.linkedin.com/feed/update/urn:li:activity:${position}/`,
    }))
    expect((await put({ ...example, posts: longPosts })).status).toBe(201)
    expect((await get()).body.posts).toHaveLength(50)

    expect((await put({ ...example, posts: [example.posts[0]] })).status).toBe(200)
    expect((await put({ ...example, competitor: 'Beta Insights', followers: null }, 'Beta Insights')).status).toBe(201)

    const list = await sendJson<{ competitors: LinkedinCompetitorSummaryHttp[] }>({
      baseUrl: app.baseUrl,
      method: 'GET',
      path: `/projects/${projectId}/channels/linkedin/competitors`,
    })
    expect(list.body.competitors).toEqual([
      expect.objectContaining({ name: 'Alfa Pesquisa', status: 'complete', followers: 18400, postCount: 1 }),
      expect.objectContaining({ name: 'Beta Insights', followers: null, postCount: 10 }),
    ])
  })

  it('refuses posts beyond the limits with the invalid fields named', async () => {
    const tooMany = await put({ ...example, posts: Array.from({ length: 51 }, () => example.posts[0]) })
    expect(tooMany.status).toBe(400)
    expect(tooMany.body.error.fields?.map((field) => field.field)).toContain('posts')

    const invalid = await put({
      ...example,
      posts: [{ ...example.posts[0], text: 'a'.repeat(1501), format: 'gif', url: 'não é url' }],
    })
    expect(invalid.body.error.fields?.map((field) => field.field)).toEqual([
      'posts[0].format',
      'posts[0].text',
      'posts[0].url',
    ])
  })

  it('answers 404 COMPETITOR_NOT_FOUND for a name outside the project list', async () => {
    const saved = await put(example, 'Fantasma')
    expect(saved.status).toBe(404)
    expect(saved.body.error.code).toBe('COMPETITOR_NOT_FOUND')
  })
})
