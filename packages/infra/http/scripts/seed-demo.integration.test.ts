import { execFile } from 'node:child_process'
import { join } from 'node:path'
import { promisify } from 'node:util'
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest'
import {
  Channel,
  CompetitorRole,
  readTiktokVideoSeconds,
  TiktokEvidenceWarning,
  TiktokPost,
  TiktokTheme,
} from '@domain/competitor-analysis'
import type { ErrorBody } from '@infra/http/middlewares/error-handler'
import type { ChannelAnalysisHttp, ChannelSummaryHttp } from '@infra/http/presenters/channel-analysis-presenter'
import type { CompetitorHttp } from '@infra/http/presenters/competitor-presenter'
import type { DocumentListItemHttp } from '@infra/http/presenters/document-presenter'
import type {
  LinkedinCompetitorHttp,
  LinkedinCompetitorSummaryHttp,
} from '@infra/http/presenters/linkedin-competitor-presenter'
import type { ProjectHttp } from '@infra/http/presenters/project-presenter'
import type { SearchSnapshotHttp, SearchSnapshotSummaryHttp } from '@infra/http/presenters/search-snapshot-presenter'
import type { SeoRoundHttp, SeoRoundSummaryHttp } from '@infra/http/presenters/seo-round-presenter'
import type { TiktokRoundHttp, TiktokRoundSummaryHttp } from '@infra/http/presenters/tiktok-round-presenter'
import type { InstagramAnswerHttp } from '@infra/http/presenters/instagram-answer-presenter'
import type { InstagramBrandSheetHttp } from '@infra/http/presenters/instagram-brand-sheet-presenter'
import type { InstagramCreatorHttp } from '@infra/http/presenters/instagram-creator-presenter'
import type { InstagramExternalPageHttp } from '@infra/http/presenters/instagram-external-page-presenter'
import type { InstagramPostWithCommentsHttp } from '@infra/http/presenters/instagram-library-presenter'
import type { InstagramSummaryHttp } from '@infra/http/presenters/instagram-summary-presenter'
import { INSTAGRAM_DEMO_BRAND, INSTAGRAM_DEMO_CODES } from './seed-demo-instagram'
import { createTestApp, TestApp } from '@infra/http/__tests__/utils/create-test-app'
import { sendJson } from '@infra/http/__tests__/utils/http-client'
import {
  DEMO_SEARCH_PROPERTY,
  LATEST_SNAPSHOT_DAYS_AGO,
  LATEST_SNAPSHOT_TOTALS,
  NEAR_TOP_TEN_PAGE_COUNT,
  NEAR_TOP_TEN_QUERY_COUNT,
  PREVIOUS_SNAPSHOT_DAYS_AGO,
  PREVIOUS_SNAPSHOT_TOTALS,
  daysAgoDate,
} from './seed-demo-search-snapshot'

const RESET_DATABASE_SQL = [
  'DELETE FROM tiktok_rounds',
  'DELETE FROM instagram_summaries',
  'DELETE FROM instagram_answers',
  'DELETE FROM instagram_comment_readings',
  'DELETE FROM instagram_external_pages',
  'DELETE FROM instagram_creators',
  'DELETE FROM instagram_post_topics',
  'DELETE FROM instagram_posts',
  'DELETE FROM instagram_links',
  'DELETE FROM instagram_hashtags',
  'DELETE FROM instagram_profiles',
  'DELETE FROM instagram_session_pages',
  'DELETE FROM instagram_sessions',
  'DELETE FROM instagram_collections',
  'DELETE FROM linkedin_analyses',
  'DELETE FROM linkedin_competitors',
  'DELETE FROM search_snapshot_reasons',
  'DELETE FROM search_snapshot_pages',
  'DELETE FROM search_snapshot_queries',
  'DELETE FROM search_snapshots',
  'DELETE FROM seo_round_documents',
  'DELETE FROM seo_round_competitors',
  'DELETE FROM seo_rounds',
  'DELETE FROM channel_findings',
  'DELETE FROM channel_analyses',
  'DELETE FROM competitors',
  'DELETE FROM competitor_approvals',
  'DELETE FROM documents',
  'DELETE FROM projects',
].join('; ')

const THIRD_PARTY_VIDEOS_SENTENCE =
  'Li a página de 5 vídeos de outras pessoas sobre três concorrentes: 2 sobre a Otter, 2 sobre a Fireflies e 1 sobre a tl;dv, publicados entre 2023 e 2025. Foram achados por busca na web e não mostram com que frequência saem.'
const run = promisify(execFile)
const PACKAGE_ROOT = join(__dirname, '..')
const TSX_BIN = join(PACKAGE_ROOT, 'node_modules', '.bin', 'tsx')

describe('seed-demo script', () => {
  let app: TestApp

  async function readBody<Body>(path: string): Promise<Body> {
    const response = await sendJson<Body>({ baseUrl: app.baseUrl, method: 'GET', path })
    return response.body
  }

  beforeAll(async () => {
    app = await createTestApp()
  })

  afterAll(async () => {
    await app.dispose()
  })

  function runSeed(args: string[], apiUrl = app.baseUrl) {
    return run(TSX_BIN, ['scripts/seed-demo.ts', ...args], {
      cwd: PACKAGE_ROOT,
      env: { ...process.env, API_URL: apiUrl },
    })
  }

  it('creates the three demo projects, the eight Bancada documents and the extra projects', async () => {
    await runSeed(['--projects', '2'])

    const projects = await sendJson<{ projects: ProjectHttp[] }>({ baseUrl: app.baseUrl, method: 'GET', path: '/projects' })
    const names = projects.body.projects.map((project) => project.name)
    expect(names).toEqual(
      expect.arrayContaining(['Bancada', 'Clínica Lume', 'Rota da Feira', 'Projeto de teste 1', 'Projeto de teste 2']),
    )
    expect(projects.body.projects).toHaveLength(5)

    const bancada = projects.body.projects.find((project) => project.name === 'Bancada')
    expect(bancada).toMatchObject({ platform: 'web', phase: 'finding_market_fit' })

    const documents = await sendJson<{ documents: DocumentListItemHttp[] }>({
      baseUrl: app.baseUrl,
      method: 'GET',
      path: `/projects/${bancada?.id}/documents`,
    })
    expect(documents.body.documents.map((document) => document.title).sort()).toEqual(
      [
        'Canais e links',
        'Concorrentes',
        'Features de média importância',
        'Features importantes',
        'Proposta de valor',
        'Público e dores',
        'SEO: palavras e temas',
        'Tom de voz',
      ].sort(),
    )
  })

  it('writes real markdown in the first document', async () => {
    const projects = await sendJson<{ projects: ProjectHttp[] }>({ baseUrl: app.baseUrl, method: 'GET', path: '/projects' })
    const bancada = projects.body.projects.find((project) => project.name === 'Bancada')

    const document = await sendJson<{ body: string }>({
      baseUrl: app.baseUrl,
      method: 'GET',
      path: `/projects/${bancada?.id}/documents/features-importantes`,
    })

    expect(document.body.body).toContain('### Orçamento em PDF em 2 minutos')
    expect(document.body.body).toContain('#### Por que importa')
    expect(document.body.body).toContain('**material, mão de obra e margem**')
    expect(document.body.body).toContain('*orçado → aprovado')
    expect(document.body.body).toMatch(/^- /m)
  })

  it('fails with a clear message when the API is not reachable', async () => {
    await expect(runSeed([], 'http://127.0.0.1:1')).rejects.toMatchObject({ code: 1 })
  })

  it('rejects an invalid --projects value', async () => {
    await expect(runSeed(['--projects', 'abc'])).rejects.toMatchObject({ code: 1 })
  })

  async function findProjectId(name: string) {
    const projects = await sendJson<{ projects: ProjectHttp[] }>({ baseUrl: app.baseUrl, method: 'GET', path: '/projects' })
    return projects.body.projects.find((project) => project.name === name)?.id
  }

  describe('with --retrato', () => {
    beforeEach(() => {
      app.database.exec(RESET_DATABASE_SQL)
    })

    async function listSnapshots(projectId: string | undefined) {
      const list = await sendJson<{ snapshots: SearchSnapshotSummaryHttp[] }>({
        baseUrl: app.baseUrl,
        method: 'GET',
        path: `/projects/${projectId}/search-snapshots`,
      })
      return list.body.snapshots
    }

    async function readSnapshot(projectId: string | undefined, snapshotId: string) {
      const snapshot = await sendJson<SearchSnapshotHttp>({
        baseUrl: app.baseUrl,
        method: 'GET',
        path: `/projects/${projectId}/search-snapshots/${snapshotId}`,
      })
      return snapshot.body
    }

    it('saves the latest snapshot with indexing, the near top ten lists and no warning', async () => {
      const { stdout } = await runSeed(['--retrato', 'Bancada'])

      const projectId = await findProjectId('Bancada')
      const snapshots = await listSnapshots(projectId)
      expect(snapshots).toHaveLength(2)
      expect(snapshots[0]).toMatchObject({ isLatest: true, property: DEMO_SEARCH_PROPERTY, collectedAt: daysAgoDate(LATEST_SNAPSHOT_DAYS_AGO) })

      const latest = await readSnapshot(projectId, snapshots[0].id)
      expect(latest.totals).toEqual(LATEST_SNAPSHOT_TOTALS)
      expect(latest.nearTopTen.queries).toHaveLength(NEAR_TOP_TEN_QUERY_COUNT)
      expect(latest.nearTopTen.pages).toHaveLength(NEAR_TOP_TEN_PAGE_COUNT)
      expect(latest.indexing).toMatchObject({ indexed: 120, notIndexed: 35 })
      expect(latest.indexing?.reasons).toHaveLength(4)
      expect(latest.indexing?.reasons.reduce((total, reason) => total + reason.pages, 0)).toBe(35)
      expect(latest.warnings).toEqual([])
      expect(stdout).toContain('/search-performance')
    })

    it('saves the previous snapshot from thirty days before the latest, without indexing', async () => {
      await runSeed(['--retrato', 'Bancada'])

      const projectId = await findProjectId('Bancada')
      const snapshots = await listSnapshots(projectId)
      expect(snapshots[1]).toMatchObject({ isLatest: false, collectedAt: daysAgoDate(PREVIOUS_SNAPSHOT_DAYS_AGO) })

      const previous = await readSnapshot(projectId, snapshots[1].id)
      expect(previous.totals).toEqual(PREVIOUS_SNAPSHOT_TOTALS)
      expect(previous.indexing).toBeNull()
      expect(previous.warnings).toEqual([])
    })

    it('rejects a project the seed does not create and a missing name without creating anything', async () => {
      await expect(runSeed(['--retrato', 'Inexistente'])).rejects.toMatchObject({ code: 1 })
      await expect(runSeed(['--retrato'])).rejects.toMatchObject({ code: 1 })

      const projects = await sendJson<{ projects: ProjectHttp[] }>({ baseUrl: app.baseUrl, method: 'GET', path: '/projects' })
      expect(projects.body.projects).toHaveLength(0)
    })
  })

  describe('with --coleta', () => {
    beforeEach(() => {
      app.database.exec(RESET_DATABASE_SQL)
    })

    it('saves six competitors with one marked and the list waiting for approval', async () => {
      await runSeed(['--coleta', 'Bancada'])

      const projectId = await findProjectId('Bancada')
      const list = await sendJson<{ approval: string; competitors: CompetitorHttp[] }>({
        baseUrl: app.baseUrl,
        method: 'GET',
        path: `/projects/${projectId}/competitors`,
      })

      expect(list.body.approval).toBe('pending')
      expect(list.body.competitors).toHaveLength(6)
      const active = list.body.competitors.filter((competitor) => !competitor.incorrect)
      expect(active.filter((competitor) => competitor.role === CompetitorRole.MAIN)).toHaveLength(2)
      expect(active.filter((competitor) => competitor.role === CompetitorRole.SECONDARY)).toHaveLength(3)
      expect(list.body.competitors.filter((competitor) => competitor.incorrect).map((competitor) => competitor.name)).toEqual([
        'Marcenaria Fácil',
      ])
    })

    it('saves the channel analyses with the findings counts of the visual data and leaves tiktok and ads without collection', async () => {
      await runSeed(['--coleta', 'Bancada'])

      const projectId = await findProjectId('Bancada')
      const channels = await sendJson<{ channels: ChannelSummaryHttp[] }>({
        baseUrl: app.baseUrl,
        method: 'GET',
        path: `/projects/${projectId}/channels`,
      })
      const summary = Object.fromEntries(
        channels.body.channels.map((channel) => [channel.channel, { collected: channel.collected, score: channel.score }]),
      )
      expect(summary).toEqual({
        linkedin: { collected: true, score: 8 },
        'site-pricing': { collected: true, score: 6 },
        [Channel.X_NETWORK]: { collected: true, score: 5 },
        youtube: { collected: true, score: 4 },
        reddit: { collected: true, score: 2 },
        instagram: { collected: true, score: 0 },
        tiktok: { collected: false, score: null },
        ads: { collected: false, score: null },
      })

      const findingsCount: Record<string, number> = {}
      for (const channel of ['linkedin', 'site-pricing', 'x', 'youtube', 'reddit', 'instagram']) {
        const analysis = await sendJson<ChannelAnalysisHttp>({
          baseUrl: app.baseUrl,
          method: 'GET',
          path: `/projects/${projectId}/channels/${channel}`,
        })
        findingsCount[channel] = analysis.body.findings.length
      }
      expect(findingsCount).toEqual({ linkedin: 8, 'site-pricing': 6, [Channel.X_NETWORK]: 5, youtube: 4, reddit: 2, instagram: 0 })
    })

    it('saves the instagram demo with every answer state, visual kind, creator case, page and comment', async () => {
      await runSeed(['--coleta', 'Bancada', '--aprovada', '--instagram'])

      const projectId = await findProjectId('Bancada')
      const collections = `/projects/${projectId}/channels/instagram/collections`
      const listed = await readBody<{ collections: { id: string }[] }>(collections)
      const path = `${collections}/${listed.collections[0].id}`
      const { answers } = await readBody<{ answers: InstagramAnswerHttp[] }>(`${path}/answers`)
      const { summary } = await readBody<{ summary: InstagramSummaryHttp | null }>(`${path}/summary`)
      const { creators } = await readBody<{ creators: InstagramCreatorHttp[] }>(`${path}/creators`)
      const { pages } = await readBody<{ pages: InstagramExternalPageHttp[] }>(`${path}/external-pages`)
      const post = await readBody<InstagramPostWithCommentsHttp>(`${path}/posts/${INSTAGRAM_DEMO_CODES.citing}`)
      const { competitors } = await readBody<{ competitors: CompetitorHttp[] }>(`/projects/${projectId}/competitors`)
      const brandId = competitors.find(({ name }) => name === INSTAGRAM_DEMO_BRAND)!.id
      const sheet = await readBody<InstagramBrandSheetHttp>(`${path}/competitors/${brandId}/sheet`)

      expect(answers.map(({ state }) => state).sort()).toEqual(['answered', 'partial', 'unanswered'])
      expect(answers.flatMap(({ visuals }) => visuals.map(({ kind }) => kind)).sort()).toEqual([
        'bars',
        'comparison',
        'quotes',
        'table',
        'videos',
      ])
      expect(summary?.findings).toHaveLength(1)
      expect(creators.map(({ language }) => language).sort()).toEqual(['en', 'en', 'other', 'pt'])
      expect(pages.map(({ unavailableReason }) => unavailableReason === null).sort()).toEqual([false, true, true])
      expect(post.facts.asksForWordComment).toBe(true)
      expect(post.commentReading?.comments).toHaveLength(2)
      expect(sheet.followers.value).toBe(154000)
    })

    it('rejects --instagram without --aprovada and creates nothing', async () => {
      const failure = await runSeed(['--coleta', 'Bancada', '--instagram']).catch((error: unknown) => error as { stderr: string })

      expect(failure).toHaveProperty('stderr', expect.stringContaining('--instagram só vale junto com --coleta e --aprovada'))
      expect(await readBody<unknown>('/projects')).toEqual({ projects: [] })
    })

    it('does not write a seo channel analysis', async () => {
      await runSeed(['--coleta', 'Bancada'])

      const projectId = await findProjectId('Bancada')
      const analysis = await sendJson<ErrorBody>({
        baseUrl: app.baseUrl,
        method: 'GET',
        path: `/projects/${projectId}/channels/seo`,
      })

      expect(analysis.status).toBe(404)
      expect(analysis.body.error.code).toBe('CHANNEL_NOT_FOUND')
    })

    it('approves the list only with --aprovada', async () => {
      await runSeed(['--coleta', 'Bancada', '--aprovada'])

      const projectId = await findProjectId('Bancada')
      const list = await sendJson<{ approval: string }>({
        baseUrl: app.baseUrl,
        method: 'GET',
        path: `/projects/${projectId}/competitors`,
      })
      expect(list.body.approval).toBe('approved')
    })

    it('does not save a list or analyses without --coleta', async () => {
      await runSeed([])

      const projectId = await findProjectId('Bancada')
      const list = await sendJson<{ approval: string; competitors: CompetitorHttp[] }>({
        baseUrl: app.baseUrl,
        method: 'GET',
        path: `/projects/${projectId}/competitors`,
      })
      const channels = await sendJson<{ channels: ChannelSummaryHttp[] }>({
        baseUrl: app.baseUrl,
        method: 'GET',
        path: `/projects/${projectId}/channels`,
      })
      expect(list.body.competitors).toHaveLength(0)
      expect(channels.body.channels.every((channel) => !channel.collected)).toBe(true)
    })

    it('rejects a project the seed does not create without creating anything', async () => {
      await expect(runSeed(['--coleta', 'Projeto Inexistente'])).rejects.toMatchObject({ code: 1 })

      const projects = await sendJson<{ projects: ProjectHttp[] }>({ baseUrl: app.baseUrl, method: 'GET', path: '/projects' })
      expect(projects.body.projects).toHaveLength(0)
    })

    it('rejects --coleta without a project name and --aprovada without --coleta', async () => {
      await expect(runSeed(['--coleta'])).rejects.toMatchObject({ code: 1 })
      await expect(runSeed(['--aprovada'])).rejects.toMatchObject({ code: 1 })
    })

    describe('with --linkedin-posts', () => {
      const LINKEDIN_NAMES = ['Alfa Pesquisa', 'Beta Insights', 'Gama Dados', 'Delta Mercado', 'Épsilon Estudos']

      function readLinkedin<Body>(projectId: string | undefined, path: string) {
        return sendJson<Body>({
          baseUrl: app.baseUrl,
          method: 'GET',
          path: `/projects/${projectId}/channels/linkedin${path}`,
        })
      }

      async function readCompetitor(projectId: string | undefined, name: string) {
        const result = await readLinkedin<LinkedinCompetitorHttp>(projectId, `/competitors/${encodeURIComponent(name)}`)
        return result.body
      }

      it('saves the five competitors with the posts, people and newsletter variations', async () => {
        await runSeed(['--coleta', 'Bancada', '--aprovada', '--linkedin-posts'])

        const projectId = await findProjectId('Bancada')
        const list = await readLinkedin<{ competitors: LinkedinCompetitorSummaryHttp[] }>(projectId, '/competitors')
        expect(list.body.competitors.map((competitor) => competitor.name)).toEqual(LINKEDIN_NAMES)
        expect(list.body.competitors.map((competitor) => competitor.status)).toContain('partial')
        expect(list.body.competitors.map((competitor) => competitor.status)).toContain('complete')

        const alfa = await readCompetitor(projectId, 'Alfa Pesquisa')
        expect(alfa.people).toBeDefined()
        expect(alfa.newsletter).toBeDefined()
        expect((await readCompetitor(projectId, 'Delta Mercado')).people).toBeUndefined()
        expect((await readCompetitor(projectId, 'Épsilon Estudos')).newsletter).toBeUndefined()
      })

      it('saves the synthesis alone in Clínica Lume and nothing in Rota da Feira', async () => {
        await runSeed(['--coleta', 'Bancada', '--aprovada', '--linkedin-posts'])

        const lume = await findProjectId('Clínica Lume')
        const synthesis = await readLinkedin<ChannelAnalysisHttp>(lume, '')
        expect(synthesis.status).toBe(200)
        expect(synthesis.body.findings.length).toBeGreaterThan(0)
        const lumePosts = await readLinkedin<{ competitors: LinkedinCompetitorSummaryHttp[] }>(lume, '/competitors')
        expect(lumePosts.body.competitors).toEqual([])

        const feira = await findProjectId('Rota da Feira')
        expect((await readLinkedin<ErrorBody>(feira, '')).status).toBe(404)
      })

      it('rejects the flag without --aprovada and together with --seo', async () => {
        await expect(runSeed(['--coleta', 'Bancada', '--linkedin-posts'])).rejects.toMatchObject({
          stderr: expect.stringContaining('--linkedin-posts só vale junto com --coleta e --aprovada'),
        })
        await expect(runSeed(['--coleta', 'Bancada', '--aprovada', '--seo', '--linkedin-posts'])).rejects.toMatchObject({
          stderr: expect.stringContaining('Use --seo ou --linkedin-posts, não os dois'),
        })
      })
    })

    describe('with the seo flags', () => {
      const SEO_NAMES = ['tl;dv', 'Fireflies.ai', 'Otter.ai', 'Fathom', 'MeetGeek', 'Tactiq']

      async function readLatestRound(projectId: string | undefined) {
        const round = await sendJson<SeoRoundHttp>({
          baseUrl: app.baseUrl,
          method: 'GET',
          path: `/projects/${projectId}/seo/rounds/latest`,
        })
        return round.body
      }

      it('saves the complete round with six active competitors and no warning', async () => {
        await runSeed(['--coleta', 'Bancada', '--aprovada', '--seo'])

        const projectId = await findProjectId('Bancada')
        const list = await sendJson<{ approval: string; competitors: CompetitorHttp[] }>({
          baseUrl: app.baseUrl,
          method: 'GET',
          path: `/projects/${projectId}/competitors`,
        })
        expect(list.body.approval).toBe('approved')
        expect(list.body.competitors.map((competitor) => competitor.name)).toEqual(SEO_NAMES)
        expect(list.body.competitors.some((competitor) => competitor.incorrect)).toBe(false)

        const round = await readLatestRound(projectId)
        expect(round).toMatchObject({ status: 'complete', missing: [], warnings: [], tool: 'claude-code', collectedAt: '2026-11-21' })
        expect(round.competitors.map((competitor) => competitor.name)).toEqual(SEO_NAMES)
        expect(round.competitors.every((competitor) => competitor.collected)).toBe(true)
        expect(round.documents).toHaveLength(6)

        const rounds = await sendJson<{ rounds: SeoRoundSummaryHttp[] }>({
          baseUrl: app.baseUrl,
          method: 'GET',
          path: `/projects/${projectId}/seo/rounds`,
        })
        expect(rounds.body.rounds).toHaveLength(1)
      })

      it('keeps the eight channel analyses beside the seo round', async () => {
        await runSeed(['--coleta', 'Bancada', '--aprovada', '--seo'])

        const projectId = await findProjectId('Bancada')
        const channels = await sendJson<{ channels: ChannelSummaryHttp[] }>({
          baseUrl: app.baseUrl,
          method: 'GET',
          path: `/projects/${projectId}/channels`,
        })
        expect(channels.body.channels).toHaveLength(8)
      })

      it('saves only the first four competitors with --seo-parcial', async () => {
        await runSeed(['--coleta', 'Bancada', '--aprovada', '--seo-parcial'])

        const round = await readLatestRound(await findProjectId('Bancada'))
        expect(round.status).toBe('partial')
        expect(round.missing).toEqual(['MeetGeek', 'Tactiq'])
        expect(round.competitors.filter((competitor) => competitor.collected).map((competitor) => competitor.name)).toEqual(
          SEO_NAMES.slice(0, 4),
        )
      })

      it('warns only about tl;dv with --seo-conta-quebrada', async () => {
        await runSeed(['--coleta', 'Bancada', '--aprovada', '--seo-conta-quebrada'])

        const round = await readLatestRound(await findProjectId('Bancada'))
        expect(round.status).toBe('complete')
        expect(round.warnings).toHaveLength(1)
        expect(round.warnings[0]).toMatchObject({ check: 'pageTypeSum', competitor: 'tl;dv' })
      })

      it('saves a round from fourteen days earlier before the new one with --seo-rodadas', async () => {
        await runSeed(['--coleta', 'Bancada', '--aprovada', '--seo-rodadas'])

        const projectId = await findProjectId('Bancada')
        const rounds = await sendJson<{ rounds: SeoRoundSummaryHttp[] }>({
          baseUrl: app.baseUrl,
          method: 'GET',
          path: `/projects/${projectId}/seo/rounds`,
        })
        expect(rounds.body.rounds).toHaveLength(2)
        expect(rounds.body.rounds[0]).toMatchObject({ number: 2, isLatest: true, collectedAt: '2026-11-21' })
        expect(rounds.body.rounds[1]).toMatchObject({ number: 1, isLatest: false, collectedAt: '2026-11-07', tool: 'claude-code' })
      })

      it('rejects two variations together and a flag without --aprovada', async () => {
        await expect(runSeed(['--coleta', 'Bancada', '--aprovada', '--seo-parcial', '--seo-rodadas'])).rejects.toMatchObject({ code: 1 })
        await expect(runSeed(['--coleta', 'Bancada', '--seo'])).rejects.toMatchObject({ code: 1 })
        await expect(runSeed(['--seo'])).rejects.toMatchObject({ code: 1 })
      })
    })

    describe('with the tiktok flags', () => {
      const COMPETITOR_NAMES = ['tl;dv', 'Fireflies.ai', 'Otter.ai', 'Fathom', 'MeetGeek', 'Tactiq']
      const BODY_LIMIT_BYTES = 1_048_576

      async function seedTiktok(flag: string) {
        await runSeed(['--coleta', 'Bancada', '--aprovada', flag])
        const projectId = await findProjectId('Bancada')
        const list = await sendJson<{ rounds: TiktokRoundSummaryHttp[] }>({
          baseUrl: app.baseUrl,
          method: 'GET',
          path: `/projects/${projectId}/channels/tiktok/rounds`,
        })
        return { projectId, rounds: list.body.rounds }
      }

      async function readRound(projectId: string | undefined, roundId: string) {
        const round = await sendJson<TiktokRoundHttp>({
          baseUrl: app.baseUrl,
          method: 'GET',
          path: `/projects/${projectId}/channels/tiktok/rounds/${roundId}`,
        })
        return round.body
      }

      async function readChannel(projectId: string | undefined) {
        const channel = await sendJson<ChannelAnalysisHttp>({
          baseUrl: app.baseUrl,
          method: 'GET',
          path: `/projects/${projectId}/channels/tiktok`,
        })
        return channel.body
      }

      it('saves the complete round, the six competitors and the first research with --tiktok', async () => {
        const { projectId, rounds } = await seedTiktok('--tiktok')

        expect(rounds).toHaveLength(1)
        const round = await readRound(projectId, rounds[0].id)
        expect(round).toMatchObject({ status: 'complete', missingQueries: [] })
        const { content, creators } = round.data
        expect(content.ads.filter((ad) => ad.market === 'brazil')).toHaveLength(12)
        expect(content.ads.filter((ad) => ad.market === 'abroad')).toHaveLength(12)
        expect(creators.fromTool.filter((creator) => creator.market === 'brazil')).toHaveLength(8)
        expect(Buffer.byteLength(JSON.stringify(round.data))).toBeLessThan(BODY_LIMIT_BYTES)

        const competitors = await sendJson<{ competitors: CompetitorHttp[] }>({
          baseUrl: app.baseUrl,
          method: 'GET',
          path: `/projects/${projectId}/competitors`,
        })
        expect(competitors.body.competitors.map((competitor) => competitor.name)).toEqual(COMPETITOR_NAMES)
        expect(competitors.body.competitors.some((competitor) => competitor.incorrect)).toBe(false)

        const channel = await sendJson<ChannelAnalysisHttp>({
          baseUrl: app.baseUrl,
          method: 'GET',
          path: `/projects/${projectId}/channels/tiktok`,
        })
        expect(channel.body).toMatchObject({ channel: 'tiktok', score: 4 })
      })

      it('saves a round from fourteen days earlier and reuses its evidence with --tiktok-rodadas', async () => {
        const { projectId, rounds } = await seedTiktok('--tiktok-rodadas')

        expect(rounds.map((round) => round.collectedAt)).toEqual(['2026-12-20', '2026-12-06'])
        const newest = await readRound(projectId, rounds[0].id)
        const previous = await readRound(projectId, rounds[1].id)
        expect(previous.data.summary.conclusions).toHaveLength(5)
        expect(newest.data.summary.conclusions).toHaveLength(6)
        const reused = newest.data.summary.conclusions[0].evidences.filter(
          (evidence) => evidence.origin === 'web' && evidence.warnings.includes(TiktokEvidenceWarning.REUSED),
        )
        expect(reused).toEqual([expect.objectContaining({ readAt: '2026-12-10' })])
      })

      it('saves a partial round without the TikTok One with --tiktok-parcial', async () => {
        const { projectId, rounds } = await seedTiktok('--tiktok-parcial')

        const round = await readRound(projectId, rounds[0].id)
        expect(round.status).toBe('partial')
        expect(round.missingQueries).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 27, 28])
        expect(round.data.notCollected).toContainEqual({ item: 'TikTok One', reason: 'sem conta de anunciante' })
        expect(round.data.creators.fromTool).toEqual([])
        expect(round.data.content.ads.filter((ad) => ad.market === 'abroad')).toEqual([])
        expect(round.data.opportunities.creatorsToContact).toEqual([])
        expect(round.data.opportunities.tests.map((test) => test.inspiredByIds)).toEqual([['ad-6'], ['V1']])
      })

      it('keeps the partial round without anything taken from the missing queries', async () => {
        const { projectId, rounds } = await seedTiktok('--tiktok-parcial')

        const { data } = await readRound(projectId, rounds[0].id)

        const { content, creators, opportunities } = data
        const annotatedThemes = content.ads.map((ad) => ad.sheet.theme.text)
        const citedThemes = [...opportunities.crossReading, ...content.themes.brazil as TiktokTheme[]]
          .map((row) => row.contentTheme)
          .filter((theme) => theme !== null)
        expect(creators).toMatchObject({ foundInBrazil: 0, searchedWords: [] })
        expect(opportunities.formats.map((format) => format.title)).toEqual(['Demonstração na tela', 'Esquete de escritório'])
        expect(opportunities.tests.map((test) => test.formatTitle)).toEqual(['Demonstração na tela', 'Esquete de escritório'])
        expect(annotatedThemes).toEqual(expect.arrayContaining(citedThemes))
        expect(JSON.stringify([content.readings, opportunities])).not.toMatch(/de 20|dos 16|de 16|8 vídeos|dois mercados/)
        expect(opportunities.crossReading.filter((row) => row.market === 'abroad' && row.contentTheme !== null)).toEqual([])
      })

      it('lists no invented creator among the cited ones of the demo round, only real mentions', async () => {
        const { projectId, rounds } = await seedTiktok('--tiktok')

        const { data } = await readRound(projectId, rounds[0].id)

        expect(data.creators.cited).toEqual([])
        expect(data.creators.webMentions.map((mention) => mention.evidence.origin)).toEqual(Array(10).fill('web'))
      })

      it('saves the edge cases round with --tiktok-bordas', async () => {
        const { projectId, rounds } = await seedTiktok('--tiktok-bordas')

        const { data } = await readRound(projectId, rounds[0].id)
        const annotatedItems = [...data.content.ads, ...data.creators.fromTool]
        expect(annotatedItems.filter((item) => item.market === 'brazil')).toHaveLength(4)
        expect(data.summary.conclusions).toHaveLength(3)
        expect(data.summary.explanation).toBeTruthy()
      })

      it('saves in the edge cases round a missing format, a chapter without opening, disagreeing prices and reused evidence', async () => {
        const { projectId, rounds } = await seedTiktok('--tiktok-bordas')

        const { data } = await readRound(projectId, rounds[0].id)

        expect(data.notCollected).toContainEqual({
          item: 'Formato: carrossel',
          reason: 'o Creative Center não mostra este formato',
        })
        expect(data.market.opening).toBeNull()
        const prices = data.competitors.sheets.find((sheet) => sheet.name === 'tl;dv')?.prices
        expect(prices?.map((price) => price.publishedAt)).toEqual(['2026-11-20', '2025-08-05'])
        expect(data.market.rules.map((rule) => rule.evidence)).toEqual([
          expect.objectContaining({ readAt: '2026-11-10', warnings: [TiktokEvidenceWarning.REUSED] }),
        ])
      })

      it('saves the competitor posts read from their profile pages with --tiktok-paginas', async () => {
        const { projectId, rounds } = await seedTiktok('--tiktok-paginas')

        expect(rounds).toHaveLength(1)
        const round = await readRound(projectId, rounds[0].id)
        expect(round.status).toBe('partial')
        expect(round.missingQueries).toHaveLength(45)
        expect(round.data.tiktokPages?.posts).toHaveLength(193)
        expect(round.data.tiktokPages?.profiles).toHaveLength(6)
        expect(round.data.tiktokPages?.profiles.filter((profile) => 'creator' in profile.owner)).toEqual([])
        expect(Buffer.byteLength(JSON.stringify(round.data))).toBeLessThan(BODY_LIMIT_BYTES)
        expect(round.data.summary.conclusions).toContainEqual(
          expect.objectContaining({
            text: 'A conta que parece ser da Otter.ai (não confirmada) voltou a postar em dezembro, com 3 vídeos; a tl;dv postou 10 no mesmo período, de 1º a 23 de dezembro.',
            certainty: 'baixa',
          }),
        )
        const abroadAnswer = round.data.competitors.opening?.answers.abroad
        expect(abroadAnswer).not.toContain('da MeetGeek não achei nada')
        expect(abroadAnswer).toContain('a tl;dv postou 10 vídeos de 1º a 23 de dezembro')
        expect(abroadAnswer).toContain('de 28/05/2026 na MeetGeek, de 28/07/2026 na Tactiq e de 07/03/2024')
        expect(abroadAnswer).toContain('não confirmada, 10 dos 27 vídeos lidos')
        expect(abroadAnswer).toContain('A conta da Fathom não foi encontrada.')
        expect(round.data.competitors.onTikTok.find((entry) => entry.brand === 'Fathom')?.address).toEqual({
          missing: 'conta não encontrada',
        })

        const competitors = await sendJson<{ competitors: CompetitorHttp[] }>({
          baseUrl: app.baseUrl,
          method: 'GET',
          path: `/projects/${projectId}/competitors`,
        })
        expect(competitors.body.competitors.map((competitor) => competitor.name)).toEqual(COMPETITOR_NAMES)
      })

      it('concludes about the competitors videos with --tiktok-paginas, leaving out what is not about them', async () => {
        const { projectId, rounds } = await seedTiktok('--tiktok-paginas')

        const { data } = await readRound(projectId, rounds[0].id)

        const { conclusions } = data.summary
        expect(conclusions.map((conclusion) => conclusion.id)).toEqual(['c-8', 'c-9', 'c-10', 'c-11', 'c-1', 'c-2', 'c-7'])
        expect(conclusions[2]).toMatchObject({
          text: 'O maior vídeo entre os lidos é da Tactiq: 1,5 milhão de visualizações, publicado em 21/01/2024 e fixado no perfil. Um vídeo grande não mostra o que a conta costuma alcançar: a mediana dos vídeos lidos dela é 798,5.',
          certainty: 'baixa',
        })
        expect(
          conclusions[2].evidences.map((evidence) => (evidence.origin === 'annotation' ? evidence.queryNumber : null)),
        ).toEqual([4, 1, 2, 3, 5])
        expect(conclusions[3]).toMatchObject({
          text: 'Na tl;dv, os 7 vídeos lidos que falam de IA têm mediana de 11.300 visualizações, contra 2.089 dos outros 41. Na Tactiq foi o contrário: 622,5 contra 912,5. O assunto é hipótese pela legenda e não prova que falar de IA traz mais visualizações.',
          certainty: 'baixa',
        })
        expect(data.tiktokPages).toMatchObject({ searches: [], insideVideos: [] })
      })

      it('tells in the creators opening about the videos of other people found by web search with --tiktok-paginas', async () => {
        const { projectId, rounds } = await seedTiktok('--tiktok-paginas')

        const { data } = await readRound(projectId, rounds[0].id)

        const { opening } = data.creators
        expect(opening?.answers.abroad).toContain(THIRD_PARTY_VIDEOS_SENTENCE)
        expect(opening?.answers.brazil).not.toContain(THIRD_PARTY_VIDEOS_SENTENCE)
        expect(opening?.unknowns.filter((unknown) => unknown.item.includes('Plaud'))).toEqual([])
        expect(opening?.unknowns).toContainEqual({
          item: 'Quantos vídeos de outras pessoas saem por mês sobre cada marca',
          searchedIn: 'nenhuma busca de marca no TikTok foi salva nesta rodada',
        })
      })

      it('keeps the videos of real brands out of the invented --tiktok-paginas-bordas round', async () => {
        const { projectId, rounds } = await seedTiktok('--tiktok-paginas-bordas')

        const { data } = await readRound(projectId, rounds[0].id)

        expect(data.creators.opening?.answers.abroad).not.toContain(THIRD_PARTY_VIDEOS_SENTENCE)
      })

      it('states in those conclusions the numbers of the posts saved with --tiktok-paginas', async () => {
        const { projectId, rounds } = await seedTiktok('--tiktok-paginas')

        const { data } = await readRound(projectId, rounds[0].id)

        const posts = data.tiktokPages?.posts ?? []
        const biggest = [...posts].sort((first, second) => Number(second.views) - Number(first.views))[0]
        expect(biggest).toMatchObject({ account: 'tactiqhq', views: '1500000', pinned: true })
        expect(readBrasiliaDay(biggest.videoId)).toBe('2024-01-21')
        expect(measureMedian(posts.filter((post) => post.account === 'tactiqhq'))).toBe(798.5)
        expect(splitByArtificialIntelligence(posts, 'tldv.io')).toEqual({
          about: { count: 7, median: 11300 },
          others: { count: 41, median: 2089 },
        })
        expect(splitByArtificialIntelligence(posts, 'tactiqhq')).toEqual({
          about: { count: 16, median: 622.5 },
          others: { count: 50, median: 912.5 },
        })
      })

      it('saves the four invented brands with their edge states with --tiktok-paginas-bordas', async () => {
        const { projectId, rounds } = await seedTiktok('--tiktok-paginas-bordas')

        const { data } = await readRound(projectId, rounds[0].id)

        const pages = data.tiktokPages
        const brandProfiles = pages?.profiles.filter((profile) => 'brand' in profile.owner)
        expect(brandProfiles?.map((profile) => profile.owner)).toEqual([
          { brand: 'Marca A (exemplo)' },
          { brand: 'Marca B (exemplo)' },
          { brand: 'Marca C (exemplo)' },
          { brand: 'Marca D (exemplo)' },
        ])
        expect(pages?.pages[1].source).toBe('pasted-links')
        const postsPerItem = [1, 2, 3, 4].map((item) => pages?.posts.filter((post) => post.seenIn.includes(item)).length)
        expect(postsPerItem).toEqual([20, 3, 0, 4])
      })

      it('saves invented creator profiles and the posts read from them with --tiktok-paginas-bordas', async () => {
        const { projectId, rounds } = await seedTiktok('--tiktok-paginas-bordas')

        const { data } = await readRound(projectId, rounds[0].id)

        const study = data.tiktokPages
        const creators = (study?.profiles ?? []).filter((profile) => 'creator' in profile.owner)
        expect(creators.map((profile) => [profile.item, profile.account, profile.followers, profile.videoTotal])).toEqual([
          [37, 'exemplo.criador1', '48.2K', undefined],
          [38, 'exemplo.criador2', '126.4K', undefined],
          [39, 'exemplo.criador3', '9120', 1],
          [40, 'exemplo.criador7', { missing: 'a página não mostrou o número' }, undefined],
        ])
        const readPosts = (item: number) => (study?.posts ?? []).filter((post) => post.seenIn.includes(item))
        expect(creators.map(({ item }) => readPosts(item).length)).toEqual([14, 6, 1, 2])
        expect(creators.filter(({ item, account }) => readPosts(item).some((post) => post.account !== account))).toEqual([])
        const readAt = Date.parse('2026-12-24T00:10:00-03:00') / 1000
        const countSince = (item: number, days: number) =>
          readPosts(item).filter((post) => Number(BigInt(post.videoId) >> 32n) >= readAt - days * 86400).length
        expect([countSince(37, 28), countSince(37, 84), countSince(38, 28), countSince(39, 84)]).toEqual([5, 13, 5, 0])
        expect(readPosts(38).filter((post) => post.views === '15.3K')).toHaveLength(1)
        expect(readPosts(40).filter((post) => post.viewsItem === undefined)).toHaveLength(1)
        expect(data.queries.filter((query) => query.number >= 37 && query.number <= 41)).toEqual([
          ...[37, 38, 39, 40].map((number) => ({ number, status: 'done', reason: null })),
          { number: 41, status: 'notSeen', reason: 'a página não abriu' },
        ])
        expect(
          data.creators.fromTool.map((creator) => [creator.handle, creator.evidence.origin, creator.reason.slice(0, 8)]),
        ).toEqual(
          ['exemplo.criador1', 'exemplo.criador2', 'exemplo.criador4'].map((handle) => [handle, 'example', 'Exemplo:']),
        )
      })

      it('saves invented brand searches and the videos they found with --tiktok-paginas-bordas', async () => {
        const { projectId, rounds } = await seedTiktok('--tiktok-paginas-bordas')

        const { data } = await readRound(projectId, rounds[0].id)

        const posts = data.tiktokPages?.posts ?? []
        const found = posts.filter((post) => post.seenIn.some((item) => item >= 7 && item <= 18))
        const numberOf = new Map(found.map((post, index) => [post.videoId, index + 1]))
        expect(found.map((post) => post.caption)).toEqual(found.map((_, index) => `Vídeo de exemplo ${index + 1}`))
        expect(found).toHaveLength(12)
        expect(found.filter((post) => post.seenIn.some((item) => item <= 4))).toEqual([])
        expect(
          data.tiktokPages?.searches.map((search) => [
            search.item,
            search.brand,
            search.videoIds.map((videoId) => numberOf.get(videoId)),
          ]),
        ).toEqual([
          [7, 'Marca A (exemplo)', [1, 2, 4, 5, 7, 8, 9]],
          [8, 'Marca A (exemplo)', [1, 3, 6, 10]],
          [9, 'Marca B (exemplo)', [11]],
          [10, 'Marca B (exemplo)', [12]],
          [11, 'Marca C (exemplo)', []],
          [12, 'Marca C (exemplo)', []],
          [19, null, expect.any(Array)],
          [20, null, expect.any(Array)],
          [21, null, []],
          [23, null, expect.any(Array)],
          [24, null, expect.any(Array)],
        ])
        expect(
          found.map((post) =>
            post.brandMentions?.map((mention) => `${mention.brand.replace(' (exemplo)', '')}: ${mention.about}`),
          ),
        ).toEqual([
          ['Marca A: yes'],
          ['Marca A: yes'],
          ['Marca A: yes'],
          ['Marca A: yes', 'Marca B: yes'],
          ['Marca A: yes'],
          ['Marca A: yes'],
          ['Marca A: yes'],
          ['Marca A: yes'],
          ['Marca A: no'],
          ['Marca A: unknown'],
          ['Marca B: yes'],
          ['Marca B: yes'],
        ])
        expect(found.filter((post) => post.hashtags.includes('publi')).map((post) => numberOf.get(post.videoId))).toEqual([
          3,
        ])
        expect(
          data.tiktokPages?.insideVideos.map((video) => [
            video.item,
            numberOf.get(video.videoId),
            video.country,
            video.paidLabelSeen,
          ]),
        ).toEqual([
          [25, 1, 'BR', true],
          [26, 2, 'BR', false],
          [27, 4, 'US', false],
          [28, 5, 'PH', { missing: expect.any(String) }],
          [29, 12, { missing: expect.any(String) }, false],
          [30, undefined, 'BR', false],
          [31, undefined, 'BR', false],
          [32, undefined, 'BR', false],
          [33, undefined, 'US', false],
        ])
        expect(data.queries.filter((query) => query.status === 'done').map((query) => query.number)).toEqual(
          expect.arrayContaining([7, 8, 9, 10, 11, 12, 25, 26, 27, 28, 29]),
        )
      })

      it('saves invented category searches and the videos they found with --tiktok-paginas-bordas', async () => {
        const { projectId, rounds } = await seedTiktok('--tiktok-paginas-bordas')

        const { data } = await readRound(projectId, rounds[0].id)

        const posts = data.tiktokPages?.posts ?? []
        const found = posts.filter((post) => post.seenIn.some((item) => item >= 19 && item <= 24))
        const numberOf = new Map(found.map((post, index) => [post.videoId, index + 1]))
        const searches = (data.tiktokPages?.searches ?? []).filter((search) => search.brand === null)
        expect(searches.map((search) => [search.term, search.videoIds.map((videoId) => numberOf.get(videoId))])).toEqual([
          ['ata de reunião', [1, 2, 3, 4, 5, 6]],
          ['resumir reunião com IA', [7, 2, 8]],
          ['transcrever reunião', []],
          ['AI meeting notes', [9, 10, 11]],
          ['meeting transcription', [12, 13]],
        ])
        expect(data.queries.find((query) => query.number === 22)).toMatchObject({
          status: 'notSeen',
          reason: 'a página não abriu',
        })
        expect(found.map((post) => post.caption)).toEqual(found.map((_, index) => `Vídeo de exemplo ${index + 13}`))
        expect(found.filter((post) => !post.account.startsWith('exemplo.') || post.brandMentions)).toEqual([])
        expect([0, 6, 8].map((position) => found[position].account)).toEqual(Array(3).fill('exemplo.categoria1'))
        expect(new Set(found.flatMap((post) => post.hashtags)).size).toBeGreaterThanOrEqual(6)
        expect(found.filter((post) => post.viewsItem === undefined)).toHaveLength(1)
        const inside = (data.tiktokPages?.insideVideos ?? []).filter((video) => video.item >= 30)
        expect(inside.map((video) => numberOf.get(video.videoId))).toEqual([1, 2, 7, 9])
        expect(Number(inside[0].saves)).toBeGreaterThan(Number(inside[0].likes))
        expect(inside[1].commentQuestions).toHaveLength(5)
        expect(inside[3].likes).toEqual({ missing: expect.any(String) })
      })

      it('crosses opportunities with the example ads and inside videos of each market in --tiktok-paginas-bordas', async () => {
        const { projectId, rounds } = await seedTiktok('--tiktok-paginas-bordas')

        const { data } = await readRound(projectId, rounds[0].id)

        const inside = data.tiktokPages?.insideVideos ?? []
        const countThemes = (market: string) => {
          const sheets = [
            ...data.content.ads.filter((ad) => ad.market === market),
            ...inside.filter((video) => typeof video.country === 'string' && (video.country === 'BR') === (market === 'brazil')),
          ].map((entry) => entry.sheet.theme.text)
          return Object.fromEntries([...new Set(sheets)].map((theme) => [theme, sheets.filter((text) => text === theme).length]))
        }
        expect(countThemes('brazil')).toEqual({
          'ata e resumo sem trabalho': 5,
          'excesso de reunião': 1,
          'combinados esquecidos': 1,
        })
        expect(countThemes('abroad')).toEqual({ 'robô na chamada': 3, 'ata e resumo sem trabalho': 1 })
        expect(data.content.ads.map((ad) => [ad.market, ad.evidence])).toEqual(
          [
            ['brazil', 45],
            ['brazil', 45],
            ['abroad', 46],
          ].map(([market, queryNumber]) => [
            market,
            expect.objectContaining({ origin: 'annotation', queryNumber, example: true }),
          ]),
        )
        expect(data.queries.filter((query) => query.number === 45 || query.number === 46).map((query) => query.status)).toEqual([
          'done',
          'done',
        ])
        expect(new Set(inside.map((video) => video.sheet.videoType)).size).toBeGreaterThanOrEqual(3)
        expect(
          Object.fromEntries(data.opportunities.crossReading.map((row) => [row.id, row.contentTheme])),
        ).toEqual({
          'x-1': null,
          'x-2': null,
          'x-3': null,
          'x-4': 'ata e resumo sem trabalho',
          'x-5': null,
          'x-6': null,
          'x-7': 'robô na chamada',
          'x-8': null,
        })
        const brazilThemes = data.content.themes.brazil
        expect(Array.isArray(brazilThemes) && brazilThemes.map((theme) => theme.contentTheme)).toEqual(
          expect.arrayContaining(['ata e resumo sem trabalho', 'excesso de reunião']),
        )
      })

      it('shows each mentioned brand in the hashtags of the --tiktok-paginas-bordas search posts', async () => {
        const { projectId, rounds } = await seedTiktok('--tiktok-paginas-bordas')

        const { data } = await readRound(projectId, rounds[0].id)

        const mentioned = (data.tiktokPages?.posts ?? []).filter((post) => post.brandMentions?.length)
        const unshown = mentioned.flatMap((post) =>
          (post.brandMentions ?? [])
            .filter(({ brand }) => !post.hashtags.includes(brand.replace(/[^a-z]/gi, '').toLowerCase()))
            .map(({ brand }) => `${post.caption}: ${brand}`),
        )
        expect(mentioned).toHaveLength(12)
        expect(unshown).toEqual([])
      })

      it('does not say in the --tiktok-paginas-bordas round that nothing was searched or watched', async () => {
        const { projectId, rounds } = await seedTiktok('--tiktok-paginas-bordas')

        const { data } = await readRound(projectId, rounds[0].id)

        expect(data.notCollected).toEqual([
          { item: 'Anúncios da tl;dv', reason: 'não coletados nesta rodada' },
        ])
        expect(data.web.notSearched[0].item).toBe('Perfis de criadores no TikTok além dos 4 de exemplo')
        expect(data.summary.opening?.certaintyReason).toContain(
          'Do TikTok, nada real foi lido nesta rodada: os perfis, as buscas, os vídeos por dentro e os anúncios são de exemplo, inventados.',
        )
        expect(data.summary.opening?.certaintyReason).not.toContain('foram lidos')
        expect(data.opportunities.opening?.certaintyReason).toBe(
          'A dor existir não prova que falte vídeo sobre ela, e a coluna de conteúdo conta só os vídeos e anúncios de exemplo desta rodada.',
        )
        expect(JSON.stringify(data)).not.toMatch(
          /buscas do TikTok não foram lidas|não foram vistos por dentro|sem ver os vídeos por dentro|Buscas, vídeos|Buscas da categoria|Não há anúncios|só as buscas de marca|coluna de conteúdo está vazia/,
        )
      })

      it('words the --tiktok-paginas-bordas texts after the videos and ads the round has', async () => {
        const { projectId, rounds } = await seedTiktok('--tiktok-paginas-bordas')

        const { data } = await readRound(projectId, rounds[0].id)

        const countries = (data.tiktokPages?.insideVideos ?? []).map((video) => video.country)
        const brazilVideos = countries.filter((country) => country === 'BR').length
        const abroadVideos = countries.filter((country) => typeof country === 'string' && country !== 'BR').length
        const brazilAds = data.content.ads.filter((ad) => ad.market === 'brazil').length
        const abroadAds = data.content.ads.filter((ad) => ad.market === 'abroad').length
        expect([brazilVideos, brazilAds, abroadVideos, abroadAds]).toEqual([5, 2, 3, 1])
        expect(data.content.readings.brazil.cannotConclude).toBe(
          'Não diz qual formato rende mais: do Brasil são só 5 vídeos vistos por dentro e 2 anúncios, todos de exemplo.',
        )
        expect(data.content.readings.abroad.suggests).toBe(
          'O que aparece em cena neste mercado vem dos vídeos descritos por terceiros. Os 3 vídeos vistos por dentro e o anúncio desta rodada são de exemplo, inventados.',
        )
        expect(data.content.opening?.answers.brazil).toBe(
          'Nenhum dos 22 vídeos descritos abaixo é comprovadamente brasileiro: eles são de fora ou não têm país informado. Os vídeos brasileiros vistos por dentro nesta rodada são de exemplo, inventados.',
        )
        expect(data.creators.opening?.answers.brazil).toContain(
          'Fora a equipe da própria tl;dv, não achei na web quem fale de IA de reunião; as contas que aparecem nas buscas do TikTok desta rodada são de exemplo.',
        )

        const unknowns = [data.content, data.creators, data.opportunities].flatMap(
          (chapter) => chapter.opening?.unknowns ?? [],
        )
        expect(unknowns).toEqual(
          expect.arrayContaining([
            expect.objectContaining({ item: 'Vídeo brasileiro real desta categoria: não achado nas páginas abertas' }),
            expect.objectContaining({
              item: 'O que as pessoas comentam nos vídeos',
              searchedIn: 'só alguns vídeos, sobre as marcas e da categoria, foram vistos por dentro, e são de exemplo',
            }),
            expect.objectContaining({
              item: 'Criador real de fora que fale de anotador de reunião com IA: o mais próximo é um vídeo sobre o gravador Plaud, sem o tamanho de quem postou',
              searchedIn: 'as buscas na web desta rodada; as contas que aparecem nas buscas do TikTok são de exemplo',
            }),
            expect.objectContaining({
              item: 'Quantos vídeos sobre esses assuntos já existem no TikTok',
              searchedIn: 'as buscas de marca e da categoria desta rodada são de exemplo e não mostram o total',
            }),
          ]),
        )
      })

      it.each(['--tiktok', '--tiktok-rodadas', '--tiktok-parcial', '--tiktok-bordas', '--tiktok-paginas-bordas'])(
        'marks the search themes nobody collected as examples and supports no conclusion with their searches with %s',
        async (flag) => {
          const { projectId, rounds } = await seedTiktok(flag)

          const { data } = await readRound(projectId, rounds[0].id)

          const themes = data.content.themes.brazil as TiktokTheme[]
          expect(themes.length).toBeGreaterThan(0)
          expect(themes.map((theme) => theme.evidence)).toEqual(
            themes.map(() => expect.objectContaining({ example: true })),
          )
          const themeQueries = themes.map((theme) =>
            theme.evidence.origin === 'annotation' ? theme.evidence.queryNumber : null,
          )
          const conclusionQueries = data.summary.conclusions
            .flatMap((conclusion) => conclusion.evidences)
            .flatMap((evidence) => (evidence.origin === 'annotation' ? [evidence.queryNumber] : []))
          expect(conclusionQueries.filter((query) => themeQueries.includes(query))).toEqual([])
        },
      )

      it('suggests three formats, two creators and three tests marked as examples in --tiktok-paginas-bordas', async () => {
        const { projectId, rounds } = await seedTiktok('--tiktok-paginas-bordas')

        const { data } = await readRound(projectId, rounds[0].id)

        const { formats, creatorsToContact, tests } = data.opportunities
        expect(formats.map((format) => [format.title, format.conclusionId])).toEqual([
          ['Demonstração na tela', 'c-2'],
          ['Pessoa falando para a câmera', 'c-4'],
          ['Carrossel de imagens', 'c-3'],
        ])
        expect(creatorsToContact.map((creator) => creator.title)).toEqual(['@exemplo.criador1', '@exemplo.criador2'])
        expect([...formats, ...creatorsToContact, ...tests].map((suggestion) => suggestion.evidence)).toEqual(
          Array(8).fill({ origin: 'example', statement: 'Sugestão inventada para mostrar a tela.' }),
        )
        const texts = [...formats, ...creatorsToContact].flatMap(({ reason, proof }) => [reason, proof])
        expect(texts.filter((text) => !text.startsWith('Exemplo:') || /\d/.test(text))).toEqual([])
        expect(tests.map((test) => [test.title, test.formatTitle])).toEqual(
          formats.map((format) => [format.title, format.title]),
        )
        expect(tests.map(({ theme, tone, publications, from, accountHistory }) => ({ theme, tone, publications, from, accountHistory }))).toEqual(
          Array(3).fill({
            theme: 'ata e resumo sem trabalho',
            tone: 'informal',
            publications: 3,
            from: { type: 'pain', id: 'x-4' },
            accountHistory: null,
          }),
        )
        const posts = data.tiktokPages?.posts ?? []
        const brandAccounts = (data.tiktokPages?.profiles ?? []).flatMap((profile) =>
          'brand' in profile.owner ? [profile.account] : [],
        )
        const describeSource = (id: string) => {
          const ad = data.content.ads.find((candidate) => candidate.id === id)
          if (ad) return `ad:${ad.market}`
          const post = posts.find((candidate) => candidate.videoId === id)
          if (!post) return 'unknown'
          if (brandAccounts.includes(post.account)) return 'post:brand'
          return post.brandMentions?.some((mention) => mention.about === 'yes') ? 'post:ugc' : 'post:other'
        }
        expect(tests.map((test) => test.inspiredByIds.map(describeSource))).toEqual([
          ['ad:brazil', 'post:brand'],
          ['post:ugc'],
          ['post:brand'],
        ])
      })

      it('leaves the search themes out of the real --tiktok-paginas round', async () => {
        const { projectId, rounds } = await seedTiktok('--tiktok-paginas')

        const round = await readRound(projectId, rounds[0].id)

        const { data } = round
        expect(data.content.themes.brazil).toEqual({ missing: 'não coletados nesta rodada' })
        expect(data.opportunities).toMatchObject({ formats: [], creatorsToContact: [], tests: [] })
        expect(round.missingQueries).toEqual(expect.arrayContaining([47, 48, 49, 50]))
        expect(data.notCollected).toEqual([
          {
            item: 'Buscas, vídeos por dentro, perfis de criadores, anúncios e temas do Creator Search Insights',
            reason: 'não coletados nesta rodada',
          },
        ])
        expect(data.content.readings.brazil.suggests).toBe(
          'Sem temas buscados, anúncios nem vídeos vistos por dentro nesta rodada: não há leitura do que se fala no Brasil.',
        )
        expect(JSON.stringify(data.content)).not.toContain('ata de reunião')
      })

      it('counts the videos of other people among what was read in the --tiktok-paginas round', async () => {
        const { projectId, rounds } = await seedTiktok('--tiktok-paginas')

        const { data } = await readRound(projectId, rounds[0].id)

        expect(data.summary.opening?.certaintyReason).toContain(
          'Do TikTok, só foram lidos perfis de marcas e a página de 5 vídeos de outras pessoas.',
        )
        expect(data.web.notSearched[0]).toMatchObject({
          item: 'Buscas e perfis de criadores no TikTok, e outros vídeos além dos 5 citados em Criadores',
          reason: 'não foram lidos nesta rodada',
        })
      })

      it.each(['--tiktok-paginas', '--tiktok-paginas-bordas'])(
        'says the creators with a known size were found outside TikTok with %s',
        async (flag) => {
          const { projectId, rounds } = await seedTiktok(flag)

          const { data } = await readRound(projectId, rounds[0].id)

          expect(data.creators.opening?.answers.brazil).toContain(
            'Em páginas fora do TikTok, achei só 3 criadores com tamanho de TikTok e data: dois falam de rotina',
          )
          expect(data.creators.opening?.answers.abroad).toContain(
            'Em páginas fora do TikTok, achei 12 criadores com tamanho de TikTok e data, todos de IA',
          )
        },
      )

      it('does not say in the --tiktok-paginas-bordas round that no video was counted', async () => {
        const { projectId, rounds } = await seedTiktok('--tiktok-paginas-bordas')

        const { data } = await readRound(projectId, rounds[0].id)

        const answer = data.opportunities.opening?.answers.brazil
        expect(answer).not.toContain('não contamos os vídeos')
        expect(answer).toContain(
          'São apostas: a dúvida apareceu no que foi lido na web. Os vídeos e anúncios contados abaixo são de exemplo e não mostram quantos já respondem a ela.',
        )
      })

      it('marks as done only the profile queries that have a profile in --tiktok-paginas-bordas', async () => {
        const { projectId, rounds } = await seedTiktok('--tiktok-paginas-bordas')

        const { data } = await readRound(projectId, rounds[0].id)

        const profileQueries = data.queries.filter((query) => query.number <= 6).map((query) => query.number)
        expect(profileQueries).toEqual([1, 2, 3, 4])
      })

      it.each(['--tiktok', '--tiktok-parcial', '--tiktok-bordas', '--tiktok-paginas', '--tiktok-paginas-bordas'])(
        'states no invented fact about a real brand in the channel analysis with %s',
        async (flag) => {
          const { projectId } = await seedTiktok(flag)

          const channel = await readChannel(projectId)

          expect(channel.findings.filter((finding) => finding.kind === 'fact')).toEqual([])
          expect(JSON.stringify(channel)).not.toMatch(/example\.com|Siga no TikTok/)
        },
      )

      it('writes the channel analysis of --tiktok-paginas after what the pages showed', async () => {
        const { projectId } = await seedTiktok('--tiktok-paginas')

        const channel = await readChannel(projectId)

        expect(channel.rationale).toBe(
          'Li o perfil de cinco dos seis concorrentes; o da Fathom não foi achado. A tl;dv, a Tactiq e a MeetGeek têm mais de 100 vídeos; a Fireflies e a Otter, em contas não confirmadas, têm 27 e 5.',
        )
        expect(channel.bestContent?.evidence).toBe(
          'Nenhum vídeo foi visto por dentro nesta rodada: é uma aposta a testar.',
        )
        expect(channel.findings.map((finding) => finding.statement)).not.toContain(
          'O assunto principal parece ser humor de reunião.',
        )
      })

      it('says in the channel analysis of --tiktok-paginas-bordas that the TikTok data is invented', async () => {
        const { projectId } = await seedTiktok('--tiktok-paginas-bordas')

        const channel = await readChannel(projectId)

        expect(channel.rationale).toBe(
          'Rodada de exemplo: os perfis, as buscas, os vídeos e os anúncios do TikTok são inventados. A nota não vale como leitura do canal.',
        )
        expect(channel.bestContent?.evidence).toBe('Os vídeos vistos por dentro nesta rodada são de exemplo, inventados.')
      })

      it('rejects the two profile page variations together', async () => {
        const flags = ['--aprovada', '--tiktok-paginas', '--tiktok-paginas-bordas']

        await expect(runSeed(['--coleta', 'Bancada', ...flags])).rejects.toMatchObject({
          code: 1,
          stderr: expect.stringContaining('Use só uma variação de TikTok por vez'),
        })
      })

      it.each([
        [['--aprovada', '--tiktok', '--tiktok-parcial'], 'Use só uma variação de TikTok por vez'],
        [['--tiktok'], '--tiktok só vale junto com --coleta e --aprovada'],
        [['--aprovada', '--tiktok', '--seo'], 'Use --seo, --linkedin-posts ou --tiktok, um por vez'],
        [['--aprovada', '--tiktok', '--linkedin-posts'], 'Use --seo, --linkedin-posts ou --tiktok, um por vez'],
      ])('rejects %j', async (flags, message) => {
        await expect(runSeed(['--coleta', 'Bancada', ...flags])).rejects.toMatchObject({
          code: 1,
          stderr: expect.stringContaining(message),
        })
      })
    })
  })
})

function readBrasiliaDay(videoId: string): string {
  const brasiliaSeconds = readTiktokVideoSeconds(videoId) - 3 * 60 * 60

  return new Date(brasiliaSeconds * 1000).toISOString().slice(0, 10)
}

function measureMedian(posts: TiktokPost[]): number {
  const views = posts.map((post) => Number(post.views)).sort((first, second) => first - second)
  const middle = (views.length - 1) / 2

  return (views[Math.floor(middle)] + views[Math.ceil(middle)]) / 2
}

function splitByArtificialIntelligence(posts: TiktokPost[], account: string) {
  const accountPosts = posts.filter((post) => post.account === account)
  const isAbout = (post: TiktokPost) => 'text' in post.theme && post.theme.text === 'Fala de IA'
  const measure = (group: TiktokPost[]) => ({ count: group.length, median: measureMedian(group) })

  return {
    about: measure(accountPosts.filter(isAbout)),
    others: measure(accountPosts.filter((post) => !isAbout(post))),
  }
}
