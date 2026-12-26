import { mkdtempSync, readFileSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { beforeAll, describe, expect, it } from 'vitest'

import { buildCollectionPaths } from './collection-files'
import { readExample } from './example-files'

const API_URL = process.env.LINKEDIN_API_URL ?? 'http://127.0.0.1:7341'
const UNREACHABLE_MESSAGE = 'API fora do ar: suba `pnpm dev` com DATABASE_PATH temporário'
const OTHER_CHANNELS = ['site-pricing', 'instagram', 'youtube', 'x', 'tiktok', 'reddit', 'ads']
const MAX_FINDINGS = 30
const COMPETITOR = 'Alfa Pesquisa'

type ApiFinding = { statement: string; tool: string | null }

type ApiBody = {
  id: string
  collectedAt: string
  findings: ApiFinding[]
  channels: { channel: string }[]
  error: { code: string; fields: { field: string }[] }
}

type Reply = { status: number; body: ApiBody }

async function send(method: string, path: string, body?: unknown): Promise<Reply> {
  const response = await fetch(`${API_URL}${path}`, {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: body === undefined ? undefined : JSON.stringify(body),
  })
  return { status: response.status, body: (await response.json()) as ApiBody }
}

function buildFinding(overrides: Record<string, unknown> = {}) {
  return {
    competitor: COMPETITOR,
    aspect: 'format',
    kind: 'hypothesis',
    statement: 'Publica checklists em texto',
    ...overrides,
  }
}

function buildSynthesis(findings: unknown[]) {
  return {
    score: 7,
    rationale: 'Canal de peso médio para o projeto.',
    bestContent: { type: 'Texto com checklist', evidence: '120 reações', basis: 'fact' },
    findings,
  }
}

function buildFindings(count: number) {
  return Array.from({ length: count }, () => buildFinding({ tool: 'grok-bot' }))
}

describe('linkedin channel API', () => {
  let projectId: string
  let projectPath: string
  const copiesDirectory = mkdtempSync(join(tmpdir(), 'linkedin-copias-'))

  async function snapshotOthers() {
    const paths = [
      ...OTHER_CHANNELS.map((channel) => `${projectPath}/channels/${channel}`),
      `${projectPath}/seo/rounds`,
      `${projectPath}/competitors`,
    ]
    const bodies = await Promise.all(paths.map(async (path) => (await send('GET', path)).body))
    const summaries = (await send('GET', `${projectPath}/channels`)).body.channels
    const otherSummaries = summaries.filter((summary) => summary.channel !== 'linkedin')
    return [...bodies, otherSummaries]
  }

  function saveSynthesis(findings: unknown[]) {
    return send('PUT', `${projectPath}/channels/linkedin`, buildSynthesis(findings))
  }

  beforeAll(async () => {
    try {
      await fetch(`${API_URL}/projects`)
    } catch {
      throw new Error(UNREACHABLE_MESSAGE)
    }
    const project = await send('POST', '/projects', {
      name: `Teste LinkedIn ${Date.now()}`,
      platform: 'web',
      phase: 'no_customers',
      description: 'Projeto criado pelo teste da API do LinkedIn',
    })
    projectId = project.body.id
    projectPath = `/projects/${projectId}`
    await send('PUT', `${projectPath}/competitors`, {
      competitors: [
        {
          name: COMPETITOR,
          role: 'main',
          marketFocus: 'Pesquisa',
          services: 'Estudos',
          features: 'Posts',
          audience: 'Times',
          rationale: 'Aparece no LinkedIn',
          url: 'https://alfa-pesquisa.example',
        },
      ],
    })
    for (const channel of OTHER_CHANNELS) {
      await send('PUT', `${projectPath}/channels/${channel}`, buildSynthesis([buildFinding()]))
    }
  })

  it('answers 404 ANALYSIS_NOT_FOUND before the first collection, then accepts 30 findings with tool grok-bot', async () => {
    const before = await send('GET', `${projectPath}/channels/linkedin`)
    expect(before.status).toBe(404)
    expect(before.body.error.code).toBe('ANALYSIS_NOT_FOUND')

    const saved = await saveSynthesis(buildFindings(MAX_FINDINGS))
    expect(saved.status).toBe(201)

    const read = await send('GET', `${projectPath}/channels/linkedin`)
    expect(read.status).toBe(200)
    expect(read.body.findings.length).toBeLessThanOrEqual(MAX_FINDINGS)
    expect(read.body.findings).toHaveLength(MAX_FINDINGS)
    expect(read.body.findings.every((finding) => finding.tool === 'grok-bot')).toBe(true)
  })

  it('keeps a fact only with url and excerpt and takes a hypothesis without them', async () => {
    const fact = buildFinding({
      kind: 'fact',
      url: 'https://www.linkedin.com/feed/update/urn:li:activity:7000000000000000101/',
      excerpt: 'Checklist de 7 passos para validar uma pesquisa de mercado',
      tool: 'grok-bot',
    })
    const saved = await saveSynthesis([fact, buildFinding()])
    expect(saved.status).toBe(200)
    expect(saved.body.findings).toEqual([fact, { ...buildFinding(), url: null, excerpt: null, tool: null }])

    const withoutEvidence = await saveSynthesis([buildFinding({ kind: 'fact' })])
    expect(withoutEvidence.status).toBe(400)
    expect(withoutEvidence.body.error.fields.map((field) => field.field)).toEqual([
      'findings[0].url',
      'findings[0].excerpt',
      'findings[0].tool',
    ])
  })

  it('refuses 31 findings with TOO_MANY_ITEMS and keeps the previous analysis', async () => {
    await saveSynthesis(buildFindings(MAX_FINDINGS))
    const refused = await saveSynthesis(buildFindings(MAX_FINDINGS + 1))
    expect(refused.status).toBe(400)
    expect(refused.body.error.fields).toEqual([
      { field: 'findings', code: 'TOO_MANY_ITEMS', message: 'findings must have at most 30 items' },
    ])

    const read = await send('GET', `${projectPath}/channels/linkedin`)
    expect(read.body.findings).toHaveLength(MAX_FINDINGS)
  })

  it('writes a dated copy equal to the GET before each PUT of synthesis and of posts', async () => {
    const analysisBefore = await send('GET', `${projectPath}/channels/linkedin`)
    const posts = readExample('app-posts-exemplo.json')
    await send('PUT', `${projectPath}/channels/linkedin/competitors/${encodeURIComponent(COMPETITOR)}`, posts)
    const postsBefore = await send(
      'GET',
      `${projectPath}/channels/linkedin/competitors/${encodeURIComponent(COMPETITOR)}`,
    )
    expect(postsBefore.status).toBe(200)

    const paths = buildCollectionPaths({
      base: copiesDirectory,
      startedAt: new Date().toISOString(),
      existing: [],
      competitors: [{ name: COMPETITOR, previousPostsCollectedAt: postsBefore.body.collectedAt }],
      previousAppCollectedAt: analysisBefore.body.collectedAt,
    })
    const previousApp = join(copiesDirectory, `app-${paths.previousApp!.split('/').pop()}`)
    const previousPosts = join(copiesDirectory, `posts-${Object.values(paths.previousPosts)[0].split('/').pop()}`)
    writeFileSync(previousApp, JSON.stringify(analysisBefore.body))
    writeFileSync(previousPosts, JSON.stringify(postsBefore.body))

    expect(paths.previousApp).toMatch(/analise-anterior-app_\d{4}-\d{2}-\d{2}\.json$/)
    expect(Object.values(paths.previousPosts)[0]).toMatch(
      /analise-anterior-posts_alfa-pesquisa_\d{4}-\d{2}-\d{2}\.json$/,
    )

    await saveSynthesis([buildFinding({ statement: 'Nova leitura' })])
    await send('PUT', `${projectPath}/channels/linkedin/competitors/${encodeURIComponent(COMPETITOR)}`, {
      ...posts,
      followers: 1,
    })

    expect(JSON.parse(readFileSync(previousApp, 'utf8'))).toEqual(analysisBefore.body)
    expect(JSON.parse(readFileSync(previousPosts, 'utf8'))).toEqual(postsBefore.body)
    const analysisAfter = await send('GET', `${projectPath}/channels/linkedin`)
    expect(analysisAfter.body.findings[0].statement).toBe('Nova leitura')
  })

  it('leaves the other 7 channels, SEO and the competitors as they were after the LinkedIn writes', async () => {
    const before = await snapshotOthers()

    await saveSynthesis(buildFindings(3))
    await send('PUT', `${projectPath}/channels/linkedin/competitors/${encodeURIComponent(COMPETITOR)}`, {
      ...readExample('app-posts-exemplo.json'),
      followers: 2,
    })

    expect(await snapshotOthers()).toEqual(before)
  })
})
