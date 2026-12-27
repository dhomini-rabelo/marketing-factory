import { execFile } from 'node:child_process'
import { cpSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { createServer } from 'node:http'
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

type CreatorListing = { creators: { handle: string }[] }
type ExternalPageListing = { pages: { url: string }[] }

describe('load-instagram-reading script', () => {
  let app: TestApp
  let projectId: string
  let folderPath: string

  beforeAll(async () => {
    app = await createTestApp()
  })

  afterAll(async () => {
    await app.dispose()
  })

  beforeEach(async () => {
    resetInstagramData(app)
    projectId = (await openInstagramTarget(app)).projectId
    app.database.exec('DELETE FROM instagram_collections')
    folderPath = mkdtempSync(join(tmpdir(), 'instagram-reading-'))
    cpSync(FIXTURES_FOLDER, folderPath, { recursive: true })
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
    expect(progress.posts).toMatchObject({ total: 1, discarded: 1 })
    expect(links.links).toHaveLength(3)
  })

  it('stores the creators and the external pages after the posts and counts them', async () => {
    const { stdout } = await runLoad()

    const { creators, externalPages, progress } = await readStored()
    expect(creators.map(({ handle }) => handle).sort()).toEqual([SECOND_CREATOR, FIRST_CREATOR])
    expect(externalPages.map(({ url }) => url).sort()).toEqual([FIRST_PAGE, SECOND_PAGE])
    expect(progress.posts).toMatchObject({ total: 1 })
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
    expect((await readProgress(await findTarget())).body.posts).toMatchObject({ total: 1 })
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

  it('loads only the posts when the folder has no creators nor external pages', async () => {
    rmSync(join(folderPath, CREATORS_FILE))
    rmSync(join(folderPath, EXTERNAL_PAGES_FILE))

    const { stdout } = await runLoad()

    const { creators, externalPages, progress } = await readStored()
    expect(creators).toEqual([])
    expect(externalPages).toEqual([])
    expect(progress.posts).toMatchObject({ total: 1 })
    expect(stdout).not.toContain('Criadores')
    expect(stdout).not.toContain('Páginas de fora')
  })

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
