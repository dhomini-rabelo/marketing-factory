import { execFile } from 'node:child_process'
import { cpSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { createServer, type Server } from 'node:http'
import type { AddressInfo } from 'node:net'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { promisify } from 'node:util'
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it } from 'vitest'
import type { InstagramCollectionHttp } from '@infra/http/presenters/instagram-collection-presenter'
import { createTestApp, TestApp } from '@infra/http/__tests__/utils/create-test-app'
import { sendJson } from '@infra/http/__tests__/utils/http-client'
import {
  type InstagramTarget,
  openInstagramTarget,
  readCollectedLinks,
  readExternalPages,
  readLibrary,
  readPost,
  readProgress,
  resetInstagramData,
} from '@infra/http/__tests__/utils/instagram-client'

const run = promisify(execFile)
const PACKAGE_ROOT = join(__dirname, '..')
const TSX_BIN = join(PACKAGE_ROOT, 'node_modules', '.bin', 'tsx')
const FIXTURES_FOLDER = join(__dirname, 'fixtures', 'instagram')

const HASHTAG_POST = 'DgFw8w-xrJD'
const CREATOR_POST = 'De9-rsAB-SD'
const UNCONFIRMED_POST = 'DY5X72kxE-4'
const FIRST_CREATOR = 'criadora.exemplo'
const SECOND_CREATOR = 'criador_exemplo'
const FIRST_PAGE = 'https://example.com/avaliacoes'
const SECOND_PAGE = 'https://example.com/outras-avaliacoes'
const CREATORS_FILE = 'criadores.json'
const EXTERNAL_PAGES_FILE = 'paginas-de-fora.json'
const BRANDS_FILE = 'marcas.json'
const ANSWERS_FILE = 'respostas.json'
const SUMMARY_FILE = 'resumo.json'
const COMPETITOR_PLACEHOLDER = 'concorrente-exemplo'
const BRAND_HANDLE = 'marca.exemplo'
const MENTION_POST = 'DmArCa-0001'

type CreatorListing = { creators: { handle: string }[] }
type ExternalPageListing = { pages: { url: string }[] }
type AnswerListing = { answers: { questionId: string; answers: { text: string }[] }[] }
type SummaryReading = { summary: { title: string } | null }

describe('load-instagram-reading script', () => {
  let app: TestApp
  let projectId: string
  let folderPath: string
  let competitorId: string

  beforeAll(async () => {
    app = await createTestApp()
  })

  afterAll(async () => {
    await app.dispose()
  })

  beforeEach(async () => {
    app.database.exec('DELETE FROM instagram_summaries; DELETE FROM instagram_answers')
    resetInstagramData(app)
    projectId = (await openInstagramTarget(app)).projectId
    app.database.exec('DELETE FROM instagram_collections')
    folderPath = mkdtempSync(join(tmpdir(), 'instagram-reading-'))
    cpSync(FIXTURES_FOLDER, folderPath, { recursive: true })
    competitorId = await readCompetitorId()
    replaceInFile(BRANDS_FILE, COMPETITOR_PLACEHOLDER, competitorId)
  })

  afterEach(() => {
    rmSync(folderPath, { recursive: true, force: true })
  })

  function runLoad({ args = [folderPath, projectId], apiUrl = app.baseUrl } = {}) {
    return run(TSX_BIN, ['scripts/load-instagram-reading.ts', ...args], {
      cwd: PACKAGE_ROOT,
      env: { ...process.env, API_URL: apiUrl },
    })
  }

  async function readCompetitorId() {
    const response = await sendJson<{ competitors: { id: string }[] }>({
      baseUrl: app.baseUrl,
      method: 'GET',
      path: `/projects/${projectId}/competitors`,
    })

    return response.body.competitors[0].id
  }

  async function listCollections() {
    const response = await sendJson<{ collections: InstagramCollectionHttp[] }>({
      baseUrl: app.baseUrl,
      method: 'GET',
      path: `/projects/${projectId}/channels/instagram/collections`,
    })

    return response.body.collections
  }

  async function findTarget(): Promise<InstagramTarget> {
    const [collection] = await listCollections()

    return { app, projectId, collectionId: collection.id }
  }

  async function sendToCollection<Body>(method: 'GET' | 'PUT', path: string, body?: unknown) {
    const { collectionId } = await findTarget()

    return sendJson<Body>({
      baseUrl: app.baseUrl,
      method,
      path: `/projects/${projectId}/channels/instagram/collections/${collectionId}/${path}`,
      body,
    })
  }

  async function readAnswered() {
    return {
      answers: (await sendToCollection<AnswerListing>('GET', 'answers')).body.answers,
      summary: (await sendToCollection<SummaryReading>('GET', 'summary')).body.summary,
    }
  }

  async function readSheet() {
    const response = await sendToCollection('GET', `competitors/${competitorId}/sheet`)

    return JSON.stringify(response.body)
  }

  async function readStored() {
    const target = await findTarget()

    return {
      collections: await listCollections(),
      progress: (await readProgress(target)).body,
      links: (await readCollectedLinks(target)).body,
      library: (await readLibrary(target)).body,
      posts: [
        (await readPost(target, HASHTAG_POST)).body,
        (await readPost(target, CREATOR_POST)).body,
      ],
      creators: await readStoredCreators(target),
      externalPages: (await readExternalPages<ExternalPageListing>(target)).body.pages,
      ...(await readAnswered()),
      sheet: await readSheet(),
    }
  }

  async function readStoredCreators(target: InstagramTarget) {
    const response = await sendJson<CreatorListing>({
      baseUrl: app.baseUrl,
      method: 'GET',
      path: `/projects/${projectId}/channels/instagram/collections/${target.collectionId}/creators`,
    })

    return response.body.creators
  }

  function replaceInFile(fileName: string, searched: string, replacement: string) {
    const path = join(folderPath, fileName)

    writeFileSync(path, readFileSync(path, 'utf8').replaceAll(searched, replacement))
  }

  function removeFiles(...fileNames: string[]) {
    fileNames.forEach((fileName) => rmSync(join(folderPath, fileName)))
  }

  async function startRecordingProxy() {
    const requests: string[] = []
    const server = createServer((request, response) => {
      const chunks: Buffer[] = []
      request.on('data', (chunk: Buffer) => chunks.push(chunk))
      request.on('end', async () => {
        requests.push(`${request.method} ${request.url?.split('/instagram/')[1]}`)
        const forwarded = await fetch(`${app.baseUrl}${request.url}`, {
          method: request.method,
          headers: { 'Content-Type': 'application/json' },
          body: chunks.length > 0 ? Buffer.concat(chunks).toString('utf8') : undefined,
        })
        response.writeHead(forwarded.status, { 'Content-Type': 'application/json' })
        response.end(await forwarded.text())
      })
    })

    return { server, requests, url: await listen(server) }
  }

  async function listen(server: Server) {
    await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve))
    const { port } = server.address() as AddressInfo

    return `http://127.0.0.1:${port}`
  }

  function changeFirstEntry(fileName: string, changes: Record<string, unknown>) {
    const path = join(folderPath, fileName)
    const [first, ...others] = JSON.parse(readFileSync(path, 'utf8')) as object[]

    writeFileSync(path, JSON.stringify([{ ...first, ...changes }, ...others]))
  }

  function changePostFile(code: string, changes: Record<string, unknown>) {
    const path = join(folderPath, 'posts', `${code}.json`)
    const post = JSON.parse(readFileSync(path, 'utf8')) as object

    writeFileSync(path, JSON.stringify({ ...post, ...changes }))
  }

  it('stores both sessions and the answered posts in the collection of the reading date', async () => {
    await runLoad()

    const { collections, progress, links } = await readStored()
    expect(collections.map(({ startedAt }) => startedAt.slice(0, 10))).toEqual(['2026-12-26'])
    expect(progress.steps.map(({ step, sessions }) => ({ step, sessions }))).toEqual([
      { step: 1, sessions: 1 },
      { step: 2, sessions: 1 },
    ])
    expect(progress.pages.grok.used).toBe(2)
    expect(progress.pages.claudeInstagram.used).toBe(3)
    expect(progress.posts).toMatchObject({ total: 2, discarded: 1 })
    expect(links.links).toHaveLength(3)
  })

  it('stores the creators and the external pages after the posts and counts them', async () => {
    const { stdout } = await runLoad()

    const { creators, externalPages, progress } = await readStored()
    expect(creators.map(({ handle }) => handle).sort()).toEqual([SECOND_CREATOR, FIRST_CREATOR])
    expect(externalPages.map(({ url }) => url).sort()).toEqual([FIRST_PAGE, SECOND_PAGE])
    expect(progress.posts).toMatchObject({ total: 2 })
    expect(stdout.indexOf('Posts enviados')).toBeLessThan(stdout.indexOf('Criadores:'))
    expect(stdout).toContain('Criadores: 2 criados, 0 completados\nCriadores recusados (0):\n')
    expect(stdout).toContain(
      'Páginas de fora: 2 criadas, 0 completadas\nPáginas de fora recusadas (0):\n',
    )
  })

  it('duplicates nothing on a second run', async () => {
    await runLoad()
    const stored = await readStored()

    const { stdout } = await runLoad()

    expect(await readStored()).toEqual(stored)
    expect(stdout).toContain('Posts enviados (2):')
    expect(stdout).toContain('Posts recusados (0):')
    expect(stdout).toContain('Criadores: 0 criados, 2 completados\nCriadores recusados (0):')
    expect(stdout).toContain(
      'Páginas de fora: 0 criadas, 2 completadas\nPáginas de fora recusadas (0):',
    )
    expect(stdout).not.toContain('respondeu 409')
  })

  it('completes, on a second run, the collection stored without speech', async () => {
    const speech = [{ ini: 0, fim: 1, texto: 'Stop taking notes' }]
    changePostFile(HASHTAG_POST, { fala: null })
    await runLoad()
    const before = await readStored()
    changePostFile(HASHTAG_POST, { fala: speech, pede_palavra: true })

    const { stdout } = await runLoad()

    const after = await readStored()
    const [hashtagBefore] = before.posts
    const [hashtagAfter] = after.posts
    expect(stdout).toContain('Posts recusados (0):')
    expect(after.collections.map(({ id }) => id)).toEqual(before.collections.map(({ id }) => id))
    expect(hashtagBefore.facts).toMatchObject({ speech: null, asksForWordComment: null })
    expect(hashtagBefore.notMeasured).toMatchObject({
      'facts.speech': 'a leitura não registrou a fala',
      'facts.asksForWordComment': 'a leitura não anotou se o post pede uma palavra',
    })
    expect(hashtagAfter.facts).toMatchObject({
      speech: [{ startSeconds: 0, endSeconds: 1, text: 'Stop taking notes' }],
      asksForWordComment: true,
    })
    expect(hashtagAfter.notMeasured).not.toHaveProperty(['facts.speech'])
    expect(hashtagAfter.notMeasured).not.toHaveProperty(['facts.asksForWordComment'])
  })

  it('prints the Grok counts and lists what was not sent with the reason', async () => {
    const { stdout } = await runLoad()

    expect(stdout).toContain('Registros do Grok: 7 declarados, 5 enviados')
    expect(stdout).toContain('Vídeos abertos juntados ao link: 0; itens em notMeasured: 1')
    expect(stdout).toContain('Páginas abertas pelo Claude: 3')
    expect(stdout).toContain(`Posts enviados (2):\n- ${CREATOR_POST}\n- ${HASHTAG_POST}\n`)
    expect(stdout).toContain(
      `Posts aguardando leitura (1):\n- ${UNCONFIRMED_POST}: a legenda não diz o tema\n`,
    )
    expect(stdout).not.toContain('fala (')
  })

  it('lists a post the API refuses with the reason and sends the others', async () => {
    changePostFile(CREATOR_POST, { motivo_escolha: '   ' })

    const { stdout } = await runLoad()

    expect(stdout).toContain(`Posts enviados (1):\n- ${HASHTAG_POST}\n`)
    expect(stdout).toContain(`Posts recusados (1):\n- ${CREATOR_POST}: PUT `)
    expect(stdout).toContain('respondeu 400')
    expect((await readProgress(await findTarget())).body.posts).toMatchObject({ total: 2 })
  })

  it('lists a creator and a page the API refuses with the reason and sends the others', async () => {
    changeFirstEntry(CREATORS_FILE, { areaDetail: '   ' })
    changeFirstEntry(EXTERNAL_PAGES_FILE, { publisher: null })

    const { stdout } = await runLoad()

    const { creators, externalPages } = await readStored()
    expect(creators.map(({ handle }) => handle)).toEqual([SECOND_CREATOR])
    expect(externalPages.map(({ url }) => url)).toEqual([SECOND_PAGE])
    expect(stdout).toContain(
      `Criadores: 1 criados, 0 completados\nCriadores recusados (1):\n- ${FIRST_CREATOR}: PUT `,
    )
    expect(stdout).toContain(
      `Páginas de fora: 1 criadas, 0 completadas\nPáginas de fora recusadas (1):\n- ${FIRST_PAGE}: PUT `,
    )
    expect(stdout).toContain('respondeu 400')
  })

  it('loads only the posts when the folder has none of the optional files', async () => {
    removeFiles(CREATORS_FILE, EXTERNAL_PAGES_FILE, BRANDS_FILE, ANSWERS_FILE, SUMMARY_FILE)

    const { stdout } = await runLoad()

    const { creators, externalPages, progress } = await readStored()
    expect(creators).toEqual([])
    expect(externalPages).toEqual([])
    expect(progress.posts).toMatchObject({ total: 1 })
    expect(stdout).not.toContain('Criadores')
    expect(stdout).not.toContain('Páginas de fora')
    expect(stdout).not.toContain('marca')
    expect(stdout).not.toContain('Respostas')
    expect(stdout).not.toContain('Resumo')
  })

  it('sends the brands on the pages, the mentioning post, the answers and the summary', async () => {
    const proxy = await startRecordingProxy()

    const { stdout } = await runLoad({ apiUrl: proxy.url })
    proxy.server.close()

    const writes = proxy.requests
      .filter((request) => request.startsWith('PUT '))
      .map((request) => request.replace(/collections\/[^/]+\//, ''))
    const order = [
      'PUT steps/2/sessions/1',
      'PUT external-pages',
      `PUT posts/${MENTION_POST}`,
      'PUT answers/1.2',
      'PUT answers/2.3',
      'PUT summary',
    ].map((request) => writes.lastIndexOf(request))
    expect(order).not.toContain(-1)
    expect(order).toEqual([...order].sort((first, second) => first - second))
    expect(stdout).toContain('Perfis de marca enviados: 1\n')
    expect(stdout).toContain(
      `Posts com marca citada enviados (1):\n- ${MENTION_POST}\nPosts com marca citada recusados (0):`,
    )
    expect(stdout).toContain('Respostas enviadas (2):\n- 1.2\n- 2.3\n')
    expect(stdout).toContain('Respostas recusadas (0):\nResumo: enviado\n')
    const { answers, summary, sheet } = await readStored()
    expect(answers.map(({ questionId }) => questionId).sort()).toEqual(['1.2', '2.3'])
    expect(summary?.title).toBe('O que a leitura de exemplo mostra')
    expect(sheet).toContain(BRAND_HANDLE)
    expect(sheet).toContain(FIRST_PAGE)
  })

  it('adds the brand profile to the session already stored, without a new page', async () => {
    const brandsPath = join(folderPath, BRANDS_FILE)
    const brands = readFileSync(brandsPath, 'utf8')
    removeFiles(BRANDS_FILE, ANSWERS_FILE, SUMMARY_FILE)
    await runLoad()
    const before = await readStored()
    writeFileSync(brandsPath, brands)

    const { stdout } = await runLoad()

    const after = await readStored()
    expect(before.sheet).not.toContain(BRAND_HANDLE)
    expect(after.sheet).toContain(BRAND_HANDLE)
    expect(after.progress.steps.map(({ sessions }) => sessions)).toEqual([1, 1])
    expect(after.progress.pages).toEqual(before.progress.pages)
    expect(stdout).not.toContain('respondeu 409')
  })

  it('keeps the answer and the summary changed in the app between two loads', async () => {
    await runLoad()
    const [first] = (JSON.parse(readFileSync(join(folderPath, ANSWERS_FILE), 'utf8')) as {
      answers: { body: object }[]
    }).answers
    const { body } = JSON.parse(readFileSync(join(folderPath, SUMMARY_FILE), 'utf8')) as {
      body: object
    }
    await sendToCollection('PUT', 'answers/1.2', {
      ...first.body,
      answers: [{ market: 'brazil', text: 'Texto corrigido no app' }],
    })
    await sendToCollection('PUT', 'summary', { ...body, title: 'Título corrigido no app' })

    const { stdout } = await runLoad()

    const { answers, summary } = await readAnswered()
    const changed = answers.find(({ questionId }) => questionId === '1.2')
    expect(changed?.answers.map(({ text }) => text)).toEqual(['Texto corrigido no app'])
    expect(summary?.title).toBe('Título corrigido no app')
    expect(stdout).toContain(
      'Respostas enviadas (0):\nRespostas que já estavam no app, não trocadas (2):\n- 1.2\n- 2.3\n',
    )
    expect(stdout).toContain('Resumo: já estava no app, não trocado')
  })

  it.each([
    {
      fileName: ANSWERS_FILE,
      searched: '"level": "low"',
      replacement: '"level": "certain"',
      field: 'answers.0.body.certainty.level',
    },
    {
      fileName: SUMMARY_FILE,
      searched: '"postCodes"',
      replacement: '"posts"',
      field: 'body.findings.0.postCodes',
    },
    {
      fileName: BRANDS_FILE,
      searched: '"fields": ["price"]',
      replacement: '"fields": []',
      field: 'facts.1.1-a.fields',
    },
    {
      fileName: BRANDS_FILE,
      searched: '"1.1-a"',
      replacement: '"9.9-z"',
      field: 'facts.9.9-z',
    },
  ])(
    'stops before sending anything, naming $field of $fileName',
    async ({ fileName, searched, replacement, field }) => {
      replaceInFile(fileName, searched, replacement)

      await expect(runLoad()).rejects.toMatchObject({
        code: 1,
        stderr: expect.stringContaining(field),
      })
      expect(await listCollections()).toEqual([])
    },
  )

  it('stops at the first post the API fails on, with a non-zero exit', async () => {
    const postRequests: string[] = []
    const failingApi = createServer((request, response) => {
      const isPostDelivery = request.url?.includes('/posts/') ?? false

      if (isPostDelivery) {
        postRequests.push(request.url ?? '')
      }

      response.writeHead(isPostDelivery ? 500 : 200, { 'Content-Type': 'application/json' })
      response.end(JSON.stringify({ id: 'collection' }))
    })
    await new Promise<void>((resolve) => failingApi.listen(0, '127.0.0.1', resolve))
    const { port } = failingApi.address() as AddressInfo

    await expect(runLoad({ apiUrl: `http://127.0.0.1:${port}` })).rejects.toMatchObject({
      code: 1,
      stderr: expect.stringContaining('respondeu 500'),
    })
    failingApi.close()

    expect(postRequests).toEqual([
      `/projects/${projectId}/channels/instagram/collections/collection/posts/${CREATOR_POST}`,
    ])
  })

  it('requires API_URL, without a default address', async () => {
    await expect(runLoad({ apiUrl: '' })).rejects.toMatchObject({
      stderr: expect.stringContaining('API_URL é obrigatória'),
    })
    expect(await listCollections()).toEqual([])
  })

  it('shows the usage when the project id is missing', async () => {
    await expect(runLoad({ args: [folderPath] })).rejects.toMatchObject({
      stderr: expect.stringContaining('Uso:'),
    })
  })

  it('fails with the API answer when the project does not exist', async () => {
    await expect(runLoad({ args: [folderPath, 'unknown'] })).rejects.toMatchObject({
      stderr: expect.stringContaining('respondeu 404'),
    })
  })
})
