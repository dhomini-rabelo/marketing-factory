import { execFile } from 'node:child_process'
import { join } from 'node:path'
import { promisify } from 'node:util'
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest'
import type { MarketResearchHttp } from '@infra/http/presenters/market-research-presenter'
import type { ProjectHttp } from '@infra/http/presenters/project-presenter'
import { createTestApp, TestApp } from '@infra/http/__tests__/utils/create-test-app'
import { sendJson } from '@infra/http/__tests__/utils/http-client'
import { MARKET_LOAD_ORDER, readMarketChapter } from './market-research/curated-data'
import { readChapters } from './youtube-research/read-chapters'

const run = promisify(execFile)
const PACKAGE_ROOT = join(__dirname, '..')
const TSX_BIN = join(PACKAGE_ROOT, 'node_modules', '.bin', 'tsx')
const BRANDS = ['Fathom', 'Fireflies.ai', 'MeetGeek', 'Otter.ai', 'Tactiq', 'tl;dv']

describe('load-market-research script', () => {
  let app: TestApp
  let projectId: string

  beforeAll(async () => {
    app = await createTestApp()
  })

  afterAll(async () => {
    await app.dispose()
  })

  beforeEach(async () => {
    const project = await request<ProjectHttp>('POST', '/projects', {
      name: 'Demo',
      platform: 'web',
      phase: 'no_customers',
      description: 'Projeto de demonstração',
    })
    projectId = project.body.id
  })

  function request<Body>(method: string, path: string, body?: unknown) {
    return sendJson<Body>({ baseUrl: app.baseUrl, method, path, body })
  }

  async function addCompetitors() {
    const competitors = BRANDS.map((name) => ({
      name,
      role: 'main',
      marketFocus: 'Global',
      services: 'Notas de reunião',
      features: 'Gravação e resumo',
      audience: 'Times',
      rationale: 'Disputa a mesma tarefa',
    }))

    const response = await request('PUT', `/projects/${projectId}/competitors`, { competitors })

    expect(response.status).toBe(201)
  }

  function load(args = [projectId]) {
    return run(TSX_BIN, ['scripts/load-market-research.ts', ...args], {
      cwd: PACKAGE_ROOT,
      env: { ...process.env, API_URL: app.baseUrl },
    })
  }

  async function readResearch() {
    const response = await request<MarketResearchHttp>('GET', `/projects/${projectId}/market-research`)

    return response.body
  }

  async function readSavedData() {
    const research = await readResearch()

    return {
      homeMarket: research.homeMarket,
      chapters: MARKET_LOAD_ORDER.map((chapterId) => ({
        chapterId,
        researchedAt: research.chapters[chapterId]?.researchedAt,
        data: research.chapters[chapterId]?.data,
      })),
    }
  }

  it('saves the four chapters exactly as written in the example files', async () => {
    await addCompetitors()
    const { stdout } = await load()

    expect(stdout).toContain('4 capítulos')
    expect(await readSavedData()).toEqual({
      homeMarket: { name: 'Brasil', language: 'pt-BR', currency: 'BRL' },
      chapters: MARKET_LOAD_ORDER.map((chapterId) => ({
        chapterId,
        researchedAt: '2026-12-24',
        data: readMarketChapter(chapterId),
      })),
    })
  })

  it('keeps the same document when loaded again', async () => {
    await addCompetitors()
    await load()
    const first = await readSavedData()
    await load()

    expect(await readSavedData()).toEqual(first)
  })

  it('profiles and places at home only the six brands of the project', async () => {
    const competitors = readMarketChapter('competitors')

    expect(competitors.profiles.map((profile) => profile.brand).sort()).toEqual([...BRANDS].sort())
    expect(competitors.homePresence.map((presence) => presence.brand).sort()).toEqual([...BRANDS].sort())
  })

  it('splits the crossing with the YouTube research by column of the same seven rows', async () => {
    const summary = readMarketChapter('summary')
    const { opportunities } = readChapters()
    const rowIds = opportunities.crossReading.map((row) => row.id)

    expect(rowIds).toHaveLength(7)
    expect(summary.crossReading.map((row) => row.id)).toEqual(rowIds)
  })

  it('repeats no space nor conclusion of the YouTube research', async () => {
    const summary = readMarketChapter('summary')
    const { opportunities, summary: youtubeSummary } = readChapters()
    const youtubeIds = new Set([...opportunities.spaces, ...youtubeSummary.conclusions].map((item) => item.id))

    expect([...summary.spaces, ...summary.conclusions].filter((item) => youtubeIds.has(item.id))).toEqual([])
  })

  it('stops at the competitors chapter when the project lacks the brands', async () => {
    await expect(load()).rejects.toMatchObject({ stderr: expect.stringContaining('COMPETITOR_NOT_FOUND') })
    const research = await readResearch()

    expect(research.chapters.competitors).toBeNull()
    expect(research.chapters.summary).toBeNull()
  })

  it('fails with the usage when the project is missing', async () => {
    await expect(load([])).rejects.toMatchObject({ stderr: expect.stringContaining('Uso:') })
  })
})
