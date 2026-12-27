import { execFile } from 'node:child_process'
import { join } from 'node:path'
import { promisify } from 'node:util'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { createTestApp, TestApp } from '@infra/http/__tests__/utils/create-test-app'
import { sendJson } from '@infra/http/__tests__/utils/http-client'
import { X_DEMO_COMPANIES } from './x-demo/companies'

const run = promisify(execFile)
const PACKAGE_ROOT = join(__dirname, '..')
const FIRST_COMPETITOR = X_DEMO_COMPANIES[0].name
const TSX_BIN = join(PACKAGE_ROOT, 'node_modules', '.bin', 'tsx')

type RoundBody = {
  tool: string
  status: string
  missing: unknown
  savedCompetitorsCount: number
}

type IndicatorsBody = {
  previousRoundId: string | null
  indicators: { value: unknown }[]
}

type CompetitorBody = {
  stages: Record<string, string>
  posts: unknown[]
  mentions: unknown[]
  signals: unknown[]
  representatives: unknown[]
}

describe('seed-demo-x script', () => {
  let app: TestApp

  beforeAll(async () => {
    app = await createTestApp()
  })

  afterAll(async () => {
    await app.dispose()
  })

  function runSeed(scenario: string, apiUrl = app.baseUrl) {
    return run(TSX_BIN, ['scripts/seed-demo-x.ts', scenario], {
      cwd: PACKAGE_ROOT,
      env: { ...process.env, API_URL: apiUrl },
    })
  }

  async function get<Body>(path: string) {
    return (await sendJson<Body>({ baseUrl: app.baseUrl, method: 'GET', path })).body
  }

  async function seedAndReadRound(scenario: string) {
    const { stdout } = await runSeed(scenario)
    const projectId = /Projeto: (\S+)/.exec(stdout)?.[1]
    const roundId = /Rodada: (\S+)/.exec(stdout)?.[1]
    const path = `/projects/${projectId}/channels/x/rounds/${roundId}`

    return { path, round: await get<RoundBody>(path) }
  }

  async function countProjects() {
    return (await get<{ projects: unknown[] }>('/projects')).projects.length
  }

  it('stops before writing anything when API_URL is missing', async () => {
    await expect(runSeed('completa', '')).rejects.toMatchObject({ stderr: expect.stringContaining('Defina API_URL') })
    expect(await countProjects()).toBe(0)
  })

  it('stops before writing anything when the scenario is unknown', async () => {
    await expect(runSeed('toString')).rejects.toMatchObject({ stderr: expect.stringContaining('Cenário desconhecido') })
    expect(await countProjects()).toBe(0)
  })

  it('writes a complete example round with a previous round to compare', async () => {
    const { path, round } = await seedAndReadRound('completa')
    const indicators = await get<IndicatorsBody>(`${path}/indicators`)

    expect(round).toMatchObject({ tool: 'example', status: 'complete', staleSynthesis: false, savedCompetitorsCount: 6 })
    expect(round.missing).toEqual({ competitors: [], creators: null, category: null, synthesis: null })
    expect(indicators.previousRoundId).not.toBeNull()
    expect(indicators.indicators.some((indicator) => indicator.value !== null)).toBe(true)
  })

  it('writes only the first competitor in the pilot scenario', async () => {
    const { round } = await seedAndReadRound('piloto')

    expect(round).toMatchObject({ tool: 'example', status: 'partial', savedCompetitorsCount: 1 })
  })

  it('writes the partial scenario in the old format, with every mention and no people yet', async () => {
    const { path, round } = await seedAndReadRound('parcial')
    const competitor = await get<CompetitorBody>(`${path}/competitors/${encodeURIComponent(FIRST_COMPETITOR)}`)

    expect(round).toMatchObject({ status: 'partial', savedCompetitorsCount: 1, creators: null, synthesis: null })
    expect(competitor.stages).toMatchObject({ mentions: 'done', people: 'not_started' })
    expect(competitor.stages).not.toHaveProperty('reputation', 'done')
    expect(competitor.posts).toHaveLength(3)
    expect(competitor.mentions).toHaveLength(36)
    expect(competitor.signals).toHaveLength(28)
    expect(competitor.representatives).toEqual([])
  })

  it('writes the old sample as a partial claude-code round', async () => {
    const { path, round } = await seedAndReadRound('amostra-antiga')
    const indicators = await get<IndicatorsBody>(`${path}/indicators`)

    expect(round).toMatchObject({ tool: 'claude-code', status: 'partial', savedCompetitorsCount: 2 })
    expect(indicators.previousRoundId).toBeNull()
  })
})
