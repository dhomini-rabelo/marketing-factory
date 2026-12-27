import { expect, type APIRequestContext } from '@playwright/test'
import { API_URL } from '@e2e/helpers/project-api'
import { uniqueName } from '@e2e/helpers/unique-name'
import { X_DEMO_COMPANIES } from '../../../../http/scripts/x-demo/companies'
import { buildCompetitorDocument } from '../../../../http/scripts/x-demo/competitor'
import { createXProject } from '../../../../http/scripts/x-demo/rounds'
import type { XPeriod } from '../../../../http/scripts/x-demo/shared'

export const X_COMPANY_NAMES = X_DEMO_COMPANIES.map(({ name }) => name)

export type XTool = 'grok-bot' | 'claude-code' | 'example'

export type XRound = {
  projectId: string
  roundId: string
  roundPath: string
  period: XPeriod
  collectedAt: string
}

export async function createXProjectViaApi(): Promise<string> {
  const competitors = X_DEMO_COMPANIES.map(
    ({ name, role, marketFocus, services, features, audience, rationale, url }) => ({
      name,
      role,
      marketFocus,
      services,
      features,
      audience,
      rationale,
      url,
    }),
  )

  return createXProject(API_URL, uniqueName('Projeto X'), competitors)
}

export async function createXRoundViaApi(
  request: APIRequestContext,
  projectId: string,
  tool: XTool,
): Promise<XRound> {
  const collectedAt = new Date().toISOString()
  const roundsPath = `/projects/${projectId}/channels/x/rounds`
  const created = await request.post(`${API_URL}${roundsPath}`, {
    data: { tool, startedAt: collectedAt, note: 'Rodada gravada pelo teste' },
  })

  expect(created.ok(), await created.text()).toBe(true)

  const { id } = (await created.json()) as { id: string }
  const roundPath = `${roundsPath}/${id}`
  const { period } = await readXViaApi<{ period: XPeriod }>(request, roundPath)

  return { projectId, roundId: id, roundPath, period, collectedAt }
}

export async function saveXCompetitorViaApi(request: APIRequestContext, round: XRound, companyIndex: number) {
  const company = X_DEMO_COMPANIES[companyIndex]
  const rivals = X_COMPANY_NAMES.filter((name) => name !== company.name)
  const data = buildCompetitorDocument({
    company,
    companyIndex,
    period: round.period,
    collectedAt: round.collectedAt,
    rivals,
    strength: 1,
  })
  const response = await request.put(`${API_URL}${round.roundPath}/competitors/${encodeURIComponent(company.name)}`, {
    data,
  })

  expect(response.ok(), await response.text()).toBe(true)
}

export async function saveAllXCompetitorsViaApi(request: APIRequestContext, round: XRound) {
  for (const index of X_DEMO_COMPANIES.keys()) {
    await saveXCompetitorViaApi(request, round, index)
  }
}

export async function readXViaApi<Body>(request: APIRequestContext, path: string): Promise<Body> {
  const response = await request.get(`${API_URL}${path}`)

  expect(response.ok(), await response.text()).toBe(true)
  return (await response.json()) as Body
}
