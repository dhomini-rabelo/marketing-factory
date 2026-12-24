import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { expect, type APIRequestContext } from '@playwright/test'
import {
  API_URL,
  approveCompetitorsViaApi,
  saveChannelViaApi,
  saveCompetitorsViaApi,
  type ChannelAnalysisInput,
  type CompetitorInput,
} from '@e2e/helpers/project-api'
import type { LinkedinCompetitorHttp } from '@/api/models/linkedin-competitor'

const HTTP_OK = 200
const HTTP_CREATED = 201
const FIXTURES_DIRECTORY = new URL('../../../../http/scripts/fixtures/linkedin/', import.meta.url)

export type LinkedinScenario = 'full' | 'synthesis-only' | 'none'

export type LinkedinCompetitorFixture = Omit<LinkedinCompetitorHttp, 'name' | 'normalizedName'>

export type LinkedinFixtures = {
  competitors: CompetitorInput[]
  synthesis: ChannelAnalysisInput
  competitorFiles: LinkedinCompetitorFixture[]
}

function readFixture<Fixture>(fileName: string): Fixture {
  return JSON.parse(readFileSync(fileURLToPath(new URL(fileName, FIXTURES_DIRECTORY)), 'utf8')) as Fixture
}

function slugify(name: string): string {
  return name
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

export function readLinkedinCompetitorFixtures(): LinkedinFixtures {
  const competitors = readFixture<CompetitorInput[]>('competitors.json')
  return {
    competitors,
    synthesis: readFixture<ChannelAnalysisInput>('synthesis.json'),
    competitorFiles: competitors.map((competitor) =>
      readFixture<LinkedinCompetitorFixture>(`${slugify(competitor.name)}.json`),
    ),
  }
}

export async function saveLinkedinCompetitorViaApi(
  request: APIRequestContext,
  projectId: string,
  name: string,
  body: LinkedinCompetitorFixture,
): Promise<void> {
  const response = await request.put(
    `${API_URL}/projects/${projectId}/channels/linkedin/competitors/${encodeURIComponent(name)}`,
    { data: body },
  )
  expect([HTTP_OK, HTTP_CREATED]).toContain(response.status())
}

export async function saveLinkedinFixturesViaApi(
  request: APIRequestContext,
  projectId: string,
  scenario: LinkedinScenario,
): Promise<void> {
  if (scenario === 'none') return

  const { competitors, synthesis, competitorFiles } = readLinkedinCompetitorFixtures()
  await saveCompetitorsViaApi(request, projectId, competitors)
  await approveCompetitorsViaApi(request, projectId)

  if (scenario === 'full') {
    for (const [index, competitor] of competitors.entries()) {
      await saveLinkedinCompetitorViaApi(request, projectId, competitor.name, competitorFiles[index])
    }
  }

  await saveChannelViaApi(request, projectId, 'linkedin', synthesis)
}
