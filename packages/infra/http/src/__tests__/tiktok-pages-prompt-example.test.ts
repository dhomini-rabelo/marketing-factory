import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import type { ErrorBody } from '@infra/http/middlewares/error-handler'
import type { ProjectHttp } from '@infra/http/presenters/project-presenter'
import { createTestApp, TestApp } from '@infra/http/__tests__/utils/create-test-app'
import { sendJson } from '@infra/http/__tests__/utils/http-client'
import { buildTiktokRoundBody } from '@infra/http/__tests__/utils/tiktok-round-body'

const PROMPTS_DIRECTORY = join(__dirname, '..', '..', '..', '..', '..', 'docs', 'pesquisa-tiktok')

const project = {
  name: 'Demo',
  platform: 'web',
  phase: 'no_customers',
  description: 'Projeto de demonstração',
}

function readExamples(fileName: string): string[] {
  const prompt = readFileSync(join(PROMPTS_DIRECTORY, fileName), 'utf8')

  return [...prompt.matchAll(/^```json\n([\s\S]*?)\n```$/gm)].map((block) => block[1])
}

describe('JSON example of prompt-analise-paginas.md', () => {
  const examples = readExamples('prompt-analise-paginas.md')
  let app: TestApp

  beforeAll(async () => {
    app = await createTestApp()
  })

  afterAll(async () => {
    await app.dispose()
  })

  it('is one tiktokPages that the route accepts, with one profile, two posts, one search and one video', async () => {
    expect(examples).toHaveLength(1)

    const { tiktokPages } = JSON.parse(examples[0])
    const { body: created } = await sendJson<ProjectHttp>({
      baseUrl: app.baseUrl,
      method: 'POST',
      path: '/projects',
      body: project,
    })
    const response = await sendJson<ErrorBody>({
      baseUrl: app.baseUrl,
      method: 'POST',
      path: `/projects/${created.id}/channels/tiktok/rounds`,
      body: { ...buildTiktokRoundBody({ scriptVersion: 2 }), tiktokPages },
    })

    expect(response.body.error?.fields ?? []).toEqual([])
    expect(response.status).toBe(201)
    expect(tiktokPages.profiles).toHaveLength(1)
    expect(tiktokPages.posts).toHaveLength(2)
    expect(tiktokPages.posts[1]).toMatchObject({ seenIn: [7, 25], views: '12 mil', viewsItem: 7 })
    expect(tiktokPages.searches).toHaveLength(1)
    expect(tiktokPages.insideVideos).toHaveLength(1)
  })
})
