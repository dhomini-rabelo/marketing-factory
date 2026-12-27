import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { DatabaseSync } from 'node:sqlite'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import type { TopicReadings } from './read-topic-readings'
import { readTopics } from './read-topics'
import { ResearchSource } from './research-source'
import { createAccentRestorer } from './restore-accents'

const COLLECTION_TABLES = `
  CREATE TABLE videos (video_id, titulo, canal, canal_id, views, likes, n_comentarios, duracao, publicado);
  CREATE TABLE class_videos (video_id, tipo, gancho, resumo, no_tema, autoria);
  CREATE TABLE resultados_busca (
    busca_id, posicao, tipo, video_id, titulo, canal, canal_id, views, duracao, publicado_aprox, descricao
  );
  CREATE TABLE videos_do_canal (video_id, publicado_aprox);
  CREATE TABLE oficiais (canal_id);
  CREATE TABLE v_inscritos (canal_id, inscritos);
  CREATE TABLE v_canal_mediana (canal_id, n_lista, views_mediana);
`

const TOPIC_TABLES = `
  CREATE TABLE temas (id, nome, recorte, ordem);
  CREATE TABLE video_temas (video_id, tema, secundario_1, secundario_2, idioma, origem, oficial);
  CREATE TABLE videos_fora_do_assunto (video_id, motivo);
`

describe('readTopics', () => {
  let directory: string
  let database: DatabaseSync
  let path: string

  beforeEach(() => {
    directory = mkdtempSync(join(tmpdir(), 'marketing-factory-topics-'))
    path = join(directory, 'research.sqlite')
    database = new DatabaseSync(path)
    database.exec(COLLECTION_TABLES)
  })

  afterEach(() => {
    database.close()
    rmSync(directory, { recursive: true, force: true })
  })

  function createTopics() {
    database.exec(TOPIC_TABLES)
    database.exec(`INSERT INTO temas VALUES ('meetings', 'Reuniões', 'Gravar', 1), ('notes', 'Atas', 'Anotar', 2)`)
  }

  function classify(videoId: string, { topicId = 'meetings', language = 'pt', origin = 'B', official = 0 } = {}) {
    database
      .prepare('INSERT INTO video_temas VALUES (?, ?, NULL, NULL, ?, ?, ?)')
      .run(videoId, topicId, language, origin, official)
  }

  function addSearchResult(videoId: string, views: number | null, publishedAt: string | null = null) {
    database
      .prepare(
        `INSERT INTO resultados_busca (busca_id, posicao, tipo, video_id, titulo, canal, canal_id, views, publicado_aprox)
         VALUES (1, 1, 'video', ?, 'Título', 'Canal', 'channel', ?, ?)`,
      )
      .run(videoId, views, publishedAt)
  }

  function read(readings: TopicReadings = new Map()) {
    const source = new ResearchSource(path)

    try {
      return readTopics(source, createAccentRestorer({}, {}), {
        referenceDay: '2026-12-24',
        curatedSummaries: {},
        readings,
      })
    } finally {
      source.close()
    }
  }

  function readVideo(videoId: string) {
    return read()?.videos.find((video) => video.id === videoId)
  }

  function readingOf(videoId: string) {
    return { text: 'Leitura', certainty: 'medium' as const, videoIds: [videoId] }
  }

  it('reads no topics from a database without the topic tables', () => {
    expect(read()).toBeUndefined()
  })

  it('reads no topics when no topic was written', () => {
    database.exec(TOPIC_TABLES)

    expect(read()).toBeUndefined()
  })

  it('keeps the 0 views of a search result as a measured value', () => {
    createTopics()
    addSearchResult('no-views', 0)
    classify('no-views')

    expect(readVideo('no-views')).toMatchObject({ views: 0 })
  })

  it('reads a search result without views as not measured', () => {
    createTopics()
    addSearchResult('unknown', null)
    classify('unknown')

    expect(readVideo('unknown')).toMatchObject({ views: null, verdict: 'no_baseline' })
  })

  it('prefers the measured 0 of one search to the missing views of another', () => {
    createTopics()
    addSearchResult('no-views', null)
    addSearchResult('no-views', 0)
    classify('no-views')

    expect(readVideo('no-views')).toMatchObject({ views: 0 })
  })

  it('takes the highest views among the searches', () => {
    createTopics()
    addSearchResult('repeated', 10)
    addSearchResult('repeated', 40)
    addSearchResult('repeated', null)
    classify('repeated')

    expect(readVideo('repeated')).toMatchObject({ views: 40 })
  })

  it('takes the approximate date of the channel list when the search has none', () => {
    createTopics()
    addSearchResult('listed', 10)
    database.exec(`INSERT INTO videos_do_canal VALUES ('listed', '2026-03-01')`)
    classify('listed')

    expect(readVideo('listed')).toMatchObject({ publishedAt: '2026-03-01', isDateApproximate: true })
  })

  it('reads a language other than Portuguese and English as other', () => {
    createTopics()
    addSearchResult('spanish', 10)
    classify('spanish', { language: 'outro' })

    expect(readVideo('spanish')).toMatchObject({ language: 'other' })
  })

  it('leaves the official videos out of the topics and counts them', () => {
    createTopics()
    addSearchResult('third-party', 10)
    classify('third-party')
    classify('official', { official: 1 })

    expect(read()).toMatchObject({ videos: [{ id: 'third-party' }], officialVideos: 1 })
  })

  it('refuses a reading of a topic that does not exist', () => {
    createTopics()

    expect(() => read(new Map([['unknown', readingOf('any')]]))).toThrow('Leitura de tema inexistente: unknown')
  })

  it('refuses a reading that cites a video of another topic', () => {
    createTopics()
    addSearchResult('of-notes', 10)
    classify('of-notes', { topicId: 'notes' })

    expect(() => read(new Map([['meetings', readingOf('of-notes')]]))).toThrow(
      'Leitura do tema meetings cita vídeo que não é dele: of-notes',
    )
  })
})
