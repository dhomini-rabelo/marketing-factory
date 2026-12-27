import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { DatabaseSync } from 'node:sqlite'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { createResearchSource } from '../fixtures/youtube-research-source'
import { createBrandBook } from './brand-book'
import { EXAMPLE_COLLECTION_DIRECTORY, readVideoCorrections, VideoCorrections } from './curated-data'
import { readProjectSettings } from './project-settings'
import { readVideos } from './read-videos'
import { ResearchSource } from './research-source'
import { createAccentRestorer } from './restore-accents'

const VIDEO_ID = 'video-1'

describe('readVideos', () => {
  let directory: string
  let source: ResearchSource

  beforeAll(() => {
    directory = mkdtempSync(join(tmpdir(), 'marketing-factory-videos-'))
    const path = join(directory, 'research.sqlite')
    createResearchSource(path, [{ videoId: VIDEO_ID, position: 1, text: 'quanto custa?', likes: 0 }])
    addTestimonial(path)
    source = new ResearchSource(path)
  })

  afterAll(() => {
    source.close()
    rmSync(directory, { recursive: true, force: true })
  })

  function addTestimonial(path: string) {
    const database = new DatabaseSync(path)

    database.exec(`
      INSERT INTO class_videos VALUES ('video-2', 'metadados', 'relato de um cliente');
      INSERT INTO v_r_base VALUES ('video-2', 'Depoimento', 'channel-1', 'Canal de exemplo', 10, '2026-05-02', 'pt',
        'depoimento', 'tldv', 'nenhum_sinal', '', NULL, 'terceiro')`)
    database.close()
  }

  function readAll(corrections: VideoCorrections) {
    const brands = createBrandBook(readProjectSettings(EXAMPLE_COLLECTION_DIRECTORY))

    return readVideos(source, createAccentRestorer({}, {}), { curatedSummaries: {}, corrections, brands })
  }

  function read(corrections: VideoCorrections) {
    return readAll(corrections)[0]
  }

  it('reads a testimonial of a third party as a video of another type', () => {
    expect(readAll({})[1]).toMatchObject({ id: 'video-2', type: 'other' })
  })

  it('keeps the database classification of a video without correction', () => {
    const video = read({ 'another-video': { commercialSignal: 'own_product' } })

    expect(video).toMatchObject({
      commercialSignal: 'sponsored',
      commercialExcerpt: 'patrocinio da transcricao',
      mainBrand: 'tl;dv',
    })
    expect(video).not.toHaveProperty('sponsor')
  })

  it('replaces only the fields of the correction', () => {
    const video = read({ [VIDEO_ID]: { commercialSignal: 'own_product', commercialExcerpt: 'meu curso' } })

    expect(video).toMatchObject({
      commercialSignal: 'own_product',
      commercialExcerpt: 'meu curso',
      mainBrand: 'tl;dv',
      type: 'review',
    })
  })

  it('tells who paid when it is not the brand of the video', () => {
    expect(read({ [VIDEO_ID]: { sponsor: 'Zapier' } })).toMatchObject({ sponsor: 'Zapier', mainBrand: 'tl;dv' })
  })

  it('corrects the ten videos of the commercial signal review, each with its proof', () => {
    const signals = Object.values(readVideoCorrections(EXAMPLE_COLLECTION_DIRECTORY)).filter(({ commercialSignal }) => commercialSignal)

    expect(signals.map(({ commercialSignal }) => commercialSignal).sort()).toEqual([
      ...Array(9).fill('own_product'),
      'sponsored',
    ])
    expect(signals.every(({ commercialExcerpt }) => commercialExcerpt)).toBe(true)
  })
})
