import { execFile } from 'node:child_process'
import { copyFileSync, cpSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { DatabaseSync } from 'node:sqlite'
import { promisify } from 'node:util'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import type { ProjectHttp } from '@infra/http/presenters/project-presenter'
import type { ResearchMaterialHttp } from '@infra/http/presenters/research-material-presenter'
import type { YoutubeResearchHttp } from '@infra/http/presenters/youtube-research-presenter'
import { createTestApp, TestApp } from '@infra/http/__tests__/utils/create-test-app'
import { sendJson } from '@infra/http/__tests__/utils/http-client'
import {
  createResearchSource,
  CURATED_CHANNEL_ID,
  type FixtureMaterial,
} from './fixtures/youtube-research-source'
import { EXAMPLE_COLLECTION_DIRECTORY, readCreatorTexts } from './youtube-research/curated-data'
import { CURATED_CHAPTERS_DIRECTORY, readChapters } from './youtube-research/read-chapters'

const run = promisify(execFile)
const PACKAGE_ROOT = join(__dirname, '..')
const TSX_BIN = join(PACKAGE_ROOT, 'node_modules', '.bin', 'tsx')
const LISTED_VIDEO_ID = '51F7u6xcy1Y'

const comments = [
  { videoId: LISTED_VIDEO_ID, position: 42, text: 'trecho listado para ficar de fora', likes: 3 },
  { videoId: LISTED_VIDEO_ID, position: 43, text: '@alguem concordo', likes: 2 },
  { videoId: LISTED_VIDEO_ID, position: 44, text: 'e gratis ou pago por mes?', likes: 1 },
]

const COLLECTED_MATERIAL: FixtureMaterial = {
  videos: [
    {
      video_id: LISTED_VIDEO_ID,
      titulo: 'Como gravar a aula',
      descricao: 'Passo a passo',
      mais_repetido: '[]',
      coletado_em: '2026-12-20 10:00:00',
    },
  ],
  canais: [
    { chave: '@inventado', canal_id: 'channel-9', nome: 'Canal inventado', coletado_em: '2026-12-20 11:00:00' },
  ],
  buscas: [{ id: 2, termo: 'gravar aula', idioma: 'pt', n_resultados: 2, em: '2026-12-21 09:00:00' }],
  resultados_busca: [
    { busca_id: 2, posicao: 1, tipo: 'video', video_id: 'found000001', titulo: 'Achado' },
    { busca_id: 2, posicao: 2, tipo: 'canal', canal_id: 'channel-8', canal: 'Canal achado' },
  ],
  transcricoes: [
    {
      video_id: LISTED_VIDEO_ID,
      status: 'ok',
      idioma: 'pt',
      origem: 'auto',
      segmentos: JSON.stringify([
        [0, 'Bom dia'],
        [7, 'Vamos gravar'],
      ]),
    },
    { video_id: 'mute0000001', status: 'sem_legenda' },
  ],
  comentarios: [
    { video_id: LISTED_VIDEO_ID, 'n': 1, texto: 'gostei muito, @[removido]', likes: 2, eh_resposta: 1 },
    { video_id: LISTED_VIDEO_ID, 'n': 2, texto: '@alguem olha isso', likes: 1, eh_resposta: 0 },
    { video_id: LISTED_VIDEO_ID, 'n': 42, texto: 'trecho listado para ficar de fora', likes: 3, eh_resposta: 0 },
    { video_id: LISTED_VIDEO_ID, 'n': 44, texto: 'e gratis ou pago por mes?', likes: 1, eh_resposta: 0 },
  ],
  class_afirmacoes: [
    {
      video_id: 'official001',
      marca: 'tldv',
      natureza: 'elogio',
      tema: 'preco',
      afirmacao: 'tem plano gratis',
      trecho: 'e gratis',
    },
  ],
  class_comentarios: [
    { video_id: LISTED_VIDEO_ID, 'n': 1, natureza: 'elogio', tema: 'aula', marca: null, resumo: 'gostou' },
    { video_id: LISTED_VIDEO_ID, 'n': 42, natureza: 'elogio', tema: 'aula', marca: null, resumo: 'citou' },
  ],
}

describe('load-youtube-research script', () => {
  let app: TestApp
  let directory: string
  let sourcePath: string
  let projectId: string

  beforeAll(async () => {
    app = await createTestApp()
    directory = mkdtempSync(join(tmpdir(), 'marketing-factory-youtube-'))
    sourcePath = join(directory, 'research.sqlite')
    createResearchSource(sourcePath, comments)
    const project = await sendJson<ProjectHttp>({
      baseUrl: app.baseUrl,
      method: 'POST',
      path: '/projects',
      body: { name: 'Demo', platform: 'web', phase: 'no_customers', description: 'Projeto de demonstração' },
    })
    projectId = project.body.id
  })

  afterAll(async () => {
    await app.dispose()
    rmSync(directory, { recursive: true, force: true })
  })

  function load(args = [sourcePath, projectId, EXAMPLE_COLLECTION_DIRECTORY]) {
    return run(TSX_BIN, ['scripts/load-youtube-research.ts', ...args], {
      cwd: PACKAGE_ROOT,
      env: { ...process.env, API_URL: app.baseUrl },
    })
  }

  async function createProject(name: string) {
    const project = await sendJson<ProjectHttp>({
      baseUrl: app.baseUrl,
      method: 'POST',
      path: '/projects',
      body: { name, platform: 'web', phase: 'no_customers', description: 'Projeto de demonstração' },
    })

    return project.body.id
  }

  async function readMaterials<Body>(id: string, rest = '') {
    const response = await sendJson<Body>({
      baseUrl: app.baseUrl,
      method: 'GET',
      path: `/projects/${id}/research-materials/youtube${rest}`,
    })

    return response.body
  }

  async function countByKind(id: string) {
    const { counts } = await readMaterials<{ counts: { kind: string; count: number }[] }>(id)

    return Object.fromEntries(counts.map(({ kind, count }) => [kind, count]))
  }

  async function readFirstItem(id: string, kind: string) {
    const { items } = await readMaterials<{ items: { id: string }[] }>(id, `/items?kind=${kind}`)

    return readMaterials<ResearchMaterialHttp>(id, `/items/${items[0].id}`)
  }

  async function readResearch() {
    const response = await sendJson<YoutubeResearchHttp>({
      baseUrl: app.baseUrl,
      method: 'GET',
      path: `/projects/${projectId}/youtube-research`,
    })

    return response.body
  }

  it('saves the collected research', async () => {
    const { stdout } = await load()
    const research = await readResearch()

    expect(stdout).toContain('3 comentários (2 sem trecho)')
    expect(research.sample).toMatchObject({ videosOnTopic: 1, commentsAnalyzed: 3 })
    expect(research.competitors).toHaveLength(6)
    expect(research.competitors[0]).toMatchObject({ name: 'tl;dv', mentions: { videos: 1, withCriticism: 1 } })
    expect(research.videos[0]).toMatchObject({ type: 'review', commercialSignal: 'sponsored' })
    expect(research.creators[0]).toMatchObject({ country: 'Brasil', subscribers: null })
    expect(research.creators[0].commercialNotes).toBe('Afiliado da ferramenta')
    expect(research.suggestions[0].language).toBe('pt')
  })

  it('stores the items of every kind through the route and does not repeat them', async () => {
    const materialPath = join(directory, 'material.sqlite')
    createResearchSource(materialPath, comments, undefined, COLLECTED_MATERIAL)
    const id = await createProject('Material')
    const args = [materialPath, id, EXAMPLE_COLLECTION_DIRECTORY]

    const { stdout } = await load(args)
    const counts = await countByKind(id)

    expect(counts).toEqual({ video: 2, channel: 2, search: 2, transcript: 1, comments: 1, reading: 2 })
    expect(stdout).toContain('Pesquisa do YouTube carregada:')
    expect(stdout).toContain('Material guardado: 10 itens; 2 comentários retidos')
    expect(stdout).toContain('0 textos da classificação retidos')
    expect(stdout).not.toContain('Aviso:')
    expect((await readFirstItem(id, 'transcript')).data).toEqual({
      language: 'pt',
      origin: 'auto',
      segments: [
        { startSeconds: 0, text: 'Bom dia' },
        { startSeconds: 7, text: 'Vamos gravar' },
      ],
    })
    expect(await readFirstItem(id, 'comments')).toMatchObject({
      title: 'Como gravar a aula',
      data: { comments: [{ position: 1, text: 'gostei muito, @[removido]', isReply: true }] },
    })
    for (const kind of ['video', 'channel', 'search', 'reading']) {
      expect(await readFirstItem(id, kind)).toMatchObject({ data: { details: expect.any(Array) } })
    }

    await load(args)

    expect(await countByKind(id)).toEqual(counts)
  })

  it('loads a collection without transcripts and comments as before', async () => {
    const id = await createProject('Sem textos')

    const { stdout } = await load([sourcePath, id, EXAMPLE_COLLECTION_DIRECTORY])

    expect(stdout).toContain('3 comentários (2 sem trecho)')
    expect(stdout).toContain('0 comentários retidos')
    expect(await countByKind(id)).toEqual({ video: 1, search: 1 })
  })

  it('sends the six curated chapters', async () => {
    await load()

    expect((await readResearch()).chapters).toEqual(readChapters())
  })

  it('sends the home market of the collection and no chapter of the market research', async () => {
    await load()
    const research = await readResearch()

    expect(research.homeMarket).toEqual({ name: 'Brasil', language: 'pt-BR', currency: 'BRL' })
    expect(Object.keys(research.chapters)).not.toContain('market')
    expect(Object.keys(research.chapters.competitors).sort()).toEqual(['opening', 'ownChannelUse'])
  })

  it('restores accents in the analysis and keeps literal quotes untouched', async () => {
    await load()
    const research = await readResearch()

    expect(research.videos[0].summary).toBe('Aula prática de gravação: elogia e critica')
    expect(research.videos[0].title).toBe('Video sem acentuacao')
    expect(research.videos[0].commercialExcerpt).toBe('patrocinio da transcricao')
    expect(research.statements[0]).toMatchObject({ text: 'o histórico e curto', quote: 'o historico e curto' })
    expect(research.comments[2]).toMatchObject({
      summary: 'pergunta se e grátis por mês',
      quote: 'e gratis ou pago por mes?',
    })
  })

  it('replaces the internal notes of a creator with the curated text', async () => {
    await load()
    const research = await readResearch()

    expect(research.creators[1]).toMatchObject({
      channelId: CURATED_CHANNEL_ID,
      niche: 'negócios',
      commercialNotes: readCreatorTexts(EXAMPLE_COLLECTION_DIRECTORY)[CURATED_CHANNEL_ID].commercialNotes,
    })
  })

  it('sends no field of the previous report', async () => {
    await load()
    const research = await readResearch()

    for (const field of ['lead', 'conclusions', 'recommendation', 'notes', 'outreach', 'gaps']) {
      expect(research).not.toHaveProperty(field)
    }
    expect(research.sample).not.toHaveProperty('creatorsEvaluated')
    for (const competitor of research.competitors) {
      expect(competitor).not.toHaveProperty('notes')
    }
    for (const creator of research.creators) {
      expect(creator).not.toHaveProperty('fit')
      expect(creator).not.toHaveProperty('reason')
    }
  })

  it('drops the quote of comments that name someone and keeps their summary', async () => {
    await load()
    const research = await readResearch()

    expect(research.comments.map((comment) => comment.quote)).toEqual([null, null, 'e gratis ou pago por mes?'])
    expect(research.comments.every((comment) => comment.summary !== '')).toBe(true)
  })

  it('saves a declared channel that was not collected with its numbers as not measured', async () => {
    const partialPath = join(directory, 'partial-collection.sqlite')
    copyFileSync(sourcePath, partialPath)
    const database = new DatabaseSync(partialPath)
    database.exec(`DELETE FROM v_canais_oficiais WHERE marca = 'otter'`)
    database.close()

    await load([partialPath, projectId, EXAMPLE_COLLECTION_DIRECTORY])
    const competitor = (await readResearch()).competitors.find(({ name }) => name === 'Otter.ai')

    expect(competitor).toMatchObject({
      channelUrl: expect.stringContaining('https://www.youtube.com/channel/'),
      videosListed: null,
      videosLast365Days: null,
    })
  })

  it('keeps the same document when loaded again', async () => {
    await load()
    const first = await readResearch()
    await load()

    expect(await readResearch()).toEqual(first)
  })

  it.each([
    ['unknown basis', `UPDATE class_videos SET base = 'audio'`, 'Base desconhecida: audio'],
    ['unknown language', `UPDATE v_r_base SET idioma = 'portugues'`, 'Idioma desconhecido: portugues'],
    ['database without requests', 'DELETE FROM requisicoes', 'sem nenhum pedido registrado'],
  ])('stops without saving on %s', async (problem, statement, message) => {
    await load()
    const saved = await readResearch()
    const brokenPath = join(directory, `${problem.replaceAll(' ', '-')}.sqlite`)
    copyFileSync(sourcePath, brokenPath)
    const database = new DatabaseSync(brokenPath)
    database.exec(statement)
    database.close()

    await expect(load([brokenPath, projectId, EXAMPLE_COLLECTION_DIRECTORY])).rejects.toMatchObject({
      stderr: expect.stringContaining(message),
    })
    expect(await readResearch()).toEqual(saved)
  })

  it.each([
    ['that is not JSON', 'padeiro daquela esquina'],
    ['with a key it does not know', JSON.stringify([{ videoId: LISTED_VIDEO_ID, 'n': 1, texto: 'padeiro' }])],
  ])('refuses a curated list %s before saving anything, without showing it', async (_, content) => {
    const collectionDirectory = mkdtempSync(join(directory, 'invalid-list-'))
    cpSync(EXAMPLE_COLLECTION_DIRECTORY, collectionDirectory, { recursive: true })
    writeFileSync(join(collectionDirectory, 'comments-without-quote.json'), content)
    const id = await createProject('Lista inválida')

    const failure = await load([sourcePath, id, collectionDirectory]).then(
      () => undefined,
      (error: { stdout: string; stderr: string }) => error.stdout + error.stderr,
    )

    expect(failure).toContain('Lista curada de comentários inválida')
    expect(failure).not.toContain('padeiro')
    const saved = await sendJson({
      baseUrl: app.baseUrl,
      method: 'GET',
      path: `/projects/${id}/youtube-research`,
    })
    expect(saved.status).toBe(404)
    expect(await countByKind(id)).toEqual({})
  })

  it('fails with the usage when the project is missing', async () => {
    await expect(load([sourcePath])).rejects.toMatchObject({ stderr: expect.stringContaining('Uso:') })
  })

  describe('with another project', () => {
    let otherDirectory: string
    let otherProjectId: string
    let research: YoutubeResearchHttp
    let output: string

    beforeAll(async () => {
      otherDirectory = mkdtempSync(join(tmpdir(), 'marketing-factory-youtube-other-'))
      writeCollection(otherDirectory)
      const project = await sendJson<ProjectHttp>({
        baseUrl: app.baseUrl,
        method: 'POST',
        path: '/projects',
        body: { name: 'Agenda', platform: 'web', phase: 'no_customers', description: 'Agenda online' },
      })
      otherProjectId = project.body.id

      const loaded = await run(
        TSX_BIN,
        ['scripts/load-youtube-research.ts', join(otherDirectory, 'pesquisa.sqlite'), otherProjectId],
        { cwd: PACKAGE_ROOT, env: { ...process.env, API_URL: app.baseUrl } },
      )
      output = loaded.stdout
      const response = await sendJson<YoutubeResearchHttp>({
        baseUrl: app.baseUrl,
        method: 'GET',
        path: `/projects/${otherProjectId}/youtube-research`,
      })
      research = response.body
    })

    afterAll(async () => {
      rmSync(otherDirectory, { recursive: true, force: true })
    })

    function writeCollection(folder: string) {
      writeFileSync(
        join(folder, 'pesquisa.json'),
        JSON.stringify({
          homeMarket: { name: 'Portugal', language: 'pt-PT', currency: 'EUR' },
          competitors: [
            { key: 'marcaja', name: 'MarcaJá', channel: '@marcaja' },
            { key: 'agendix', name: 'Agendix', channel: null },
          ],
        }),
      )
      cpSync(CURATED_CHAPTERS_DIRECTORY, join(folder, 'chapters'), { recursive: true })

      const path = join(folder, 'pesquisa.sqlite')
      createResearchSource(path, comments, {
        brandKeys: ['marcaja', 'agendix'],
        channelKeys: ['marcaja'],
        requestedAt: ['2031-03-09 10:00:00', '2031-03-10 08:30:00'],
      })

      const database = new DatabaseSync(path)
      database.exec(`UPDATE v_criadores SET pais = 'Portugal'`)
      database.exec(`UPDATE v_r_base SET data = '2030-01-15', marca_principal = 'outra:google_agenda'`)
      database.exec(`INSERT INTO v_r_base SELECT 'older', titulo, canal_id, canal, 100, '2029-12-31', idioma, tipo,
        'agendix', sinal_comercial, sinal_trecho, vezes_a_mediana, autoria FROM v_r_base`)
      database.exec(`INSERT INTO class_videos VALUES ('older', 'metadados', 'resumo antigo')`)
      database.close()
    }

    it('warns when the collection has no curated list of comments to withhold', () => {
      expect(output).toContain('Aviso: comments-without-quote.json não encontrado')
    })

    it('dates the research by the last request of the collection', () => {
      expect(research.collectedAt).toBe('2031-03-10')
      expect(research.homeMarket).toEqual({ name: 'Portugal', language: 'pt-PT', currency: 'EUR' })
    })

    it('counts as recent the year of the collection and the one before', () => {
      expect(research.videoTypes).toEqual([
        expect.objectContaining({ videos: 2, recentVideos: 1, recentMedianViews: 900 }),
      ])
    })

    it('lists the competitors of the project, including one without a channel', () => {
      expect(research.competitors.map((competitor) => competitor.name)).toEqual(['MarcaJá', 'Agendix'])
      expect(research.competitors[1]).toEqual({
        name: 'Agendix',
        channelUrl: null,
        subscribers: null,
        videosListed: 0,
        videosReported: null,
        videosLast30Days: 0,
        videosLast90Days: 0,
        videosLast365Days: 0,
        medianViews: null,
        maxViews: null,
        medianDurationSeconds: null,
        mentions: { videos: 0, portuguese: 0, positive: 0, negative: 0, mixed: 0, neutral: 0, withCriticism: 0 },
        videos: [],
      })
    })

    it('writes the brands of the project and keeps the others as classified', () => {
      expect(research.videos.map((video) => video.mainBrand)).toEqual(['google agenda', 'Agendix'])
      expect(research.statements[0].brand).toBe('MarcaJá')
      expect(research.creators[0].country).toBe('Portugal')
    })
  })
})
