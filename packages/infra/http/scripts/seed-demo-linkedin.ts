import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import type { DemoCompetitor } from './seed-demo-collection'
import { sendJson } from './send-json'

type LinkedinSeedInput = {
  projectId: string
  synthesisOnlyProjectId: string
}

const FIXTURES_DIRECTORY = fileURLToPath(new URL('./fixtures/linkedin/', import.meta.url))

function readFixture<Fixture>(fileName: string): Fixture {
  return JSON.parse(readFileSync(`${FIXTURES_DIRECTORY}${fileName}`, 'utf8')) as Fixture
}

function slugify(name: string): string {
  return name
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

export async function seedLinkedinPosts(apiUrl: string, input: LinkedinSeedInput) {
  const competitors = readFixture<DemoCompetitor[]>('competitors.json')
  const synthesis = readFixture<object>('synthesis.json')

  await sendJson(apiUrl, 'PUT', `/projects/${input.projectId}/competitors`, { competitors })
  await sendJson(apiUrl, 'PUT', `/projects/${input.projectId}/competitors-approval`, { approved: true })

  for (const competitor of competitors) {
    const posts = readFixture<object>(`${slugify(competitor.name)}.json`)
    await sendJson(
      apiUrl,
      'PUT',
      `/projects/${input.projectId}/channels/linkedin/competitors/${encodeURIComponent(competitor.name)}`,
      posts,
    )
  }

  await sendJson(apiUrl, 'PUT', `/projects/${input.projectId}/channels/linkedin`, synthesis)
  await sendJson(apiUrl, 'PUT', `/projects/${input.synthesisOnlyProjectId}/channels/linkedin`, synthesis)
}
