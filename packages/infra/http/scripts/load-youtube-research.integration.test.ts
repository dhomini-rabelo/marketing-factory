import { execFile } from 'node:child_process'
import { copyFileSync, mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { DatabaseSync } from 'node:sqlite'
import { promisify } from 'node:util'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import type { ProjectHttp } from '@infra/http/presenters/project-presenter'
import type { YoutubeResearchHttp } from '@infra/http/presenters/youtube-research-presenter'
import { createTestApp, TestApp } from '@infra/http/__tests__/utils/create-test-app'
import { sendJson } from '@infra/http/__tests__/utils/http-client'
import { createResearchSource, CURATED_CHANNEL_ID } from './fixtures/youtube-research-source'
import { readCreatorTexts } from './youtube-research/curated-data'
import { readChapters } from './youtube-research/read-chapters'

const run = promisify(execFile)
const PACKAGE_ROOT = join(__dirname, '..')
const TSX_BIN = join(PACKAGE_ROOT, 'node_modules', '.bin', 'tsx')
const LISTED_VIDEO_ID = '51F7u6xcy1Y'

const comments = [
  { videoId: LISTED_VIDEO_ID, position: 42, text: 'trecho listado para ficar de fora', likes: 3 },
  { videoId: LISTED_VIDEO_ID, position: 43, text: '@alguem concordo', likes: 2 },
  { videoId: LISTED_VIDEO_ID, position: 44, text: 'e gratis ou pago por mes?', likes: 1 },
]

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

  function load(args = [sourcePath, projectId]) {
    return run(TSX_BIN, ['scripts/load-youtube-research.ts', ...args], {
      cwd: PACKAGE_ROOT,
      env: { ...process.env, API_URL: app.baseUrl },
    })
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

  it('sends the eight curated chapters', async () => {
    await load()

    expect((await readResearch()).chapters).toEqual(readChapters())
  })

  it('profiles the six competitors and names no other brand in the profiles', async () => {
    await load()
    const research = await readResearch()
    const names = research.competitors.map((competitor) => competitor.name)
    const { profiles, brazil } = research.chapters.competitors
    const profiled = profiles.map((profile) => profile.brand)
    const inBrazil = brazil.map((entry) => entry.brand)

    expect([...profiled].sort()).toEqual([...names].sort())
    expect(inBrazil.filter((brand) => !names.includes(brand))).toEqual([])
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
      commercialNotes: readCreatorTexts()[CURATED_CHANNEL_ID].commercialNotes,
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

  it('keeps the same document when loaded again', async () => {
    await load()
    const first = await readResearch()
    await load()

    expect(await readResearch()).toEqual(first)
  })

  it.each([
    ['class_videos', 'base', 'audio', 'Base desconhecida: audio'],
    ['v_r_base', 'idioma', 'xx', 'Idioma desconhecido: xx'],
    ['v_r_base', 'marca_principal', 'outra:marca_nova', 'Marca desconhecida: marca nova'],
  ])('stops without saving on an unknown value in %s.%s', async (table, column, value, message) => {
    await load()
    const saved = await readResearch()
    const brokenPath = join(directory, `unknown-${column}.sqlite`)
    copyFileSync(sourcePath, brokenPath)
    const database = new DatabaseSync(brokenPath)
    database.prepare(`UPDATE ${table} SET ${column} = ?`).run(value)
    database.close()

    await expect(load([brokenPath, projectId])).rejects.toMatchObject({ stderr: expect.stringContaining(message) })
    expect(await readResearch()).toEqual(saved)
  })

  it('fails with the usage when the project is missing', async () => {
    await expect(load([sourcePath])).rejects.toMatchObject({ stderr: expect.stringContaining('Uso:') })
  })
})
