import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { DatabaseSync } from 'node:sqlite'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { createResearchSource } from '../fixtures/youtube-research-source'
import { createBrandBook } from './brand-book'
import { EXAMPLE_COLLECTION_DIRECTORY } from './curated-data'
import { readProjectSettings } from './project-settings'
import { readCreators } from './read-creators'
import { ResearchSource } from './research-source'
import { createAccentRestorer } from './restore-accents'

describe('readCreators', () => {
  let directory: string
  let source: ResearchSource

  beforeAll(() => {
    directory = mkdtempSync(join(tmpdir(), 'marketing-factory-creators-'))
    const path = join(directory, 'research.sqlite')
    createResearchSource(path, [{ videoId: 'video-1', position: 1, text: 'quanto custa?', likes: 0 }])
    addChannels(path)
    source = new ResearchSource(path)
  })

  afterAll(() => {
    source.close()
    rmSync(directory, { recursive: true, force: true })
  })

  function addChannels(path: string) {
    const database = new DatabaseSync(path)

    database.exec(`
      INSERT INTO v_r_criadores (canal_id, canal, url, idiomas, videos_no_tema, views_soma, tipo_criador)
      VALUES ('company', 'Empresa', 'https://www.youtube.com/channel/company', 'pt', 1, 10, 'empresa_da_categoria');
      INSERT INTO v_r_criadores (canal_id, canal, url, idiomas, videos_no_tema, views_soma)
      VALUES ('bilingual', 'Bilíngue', 'https://www.youtube.com/channel/bilingual', 'pt,en', 3, 120),
        ('tied', 'Empate', 'https://www.youtube.com/channel/tied', 'pt,en', 2, 60)`)
    addVideos(database, 'bilingual', [['en', 10], ['en', 10], ['pt', 100]])
    addVideos(database, 'tied', [['pt', 10], ['en', 50]])
    database.close()
  }

  function addVideos(database: DatabaseSync, channelId: string, videos: [string, number][]) {
    const insert = database.prepare(
      `INSERT INTO v_r_base (video_id, canal_id, idioma, views, autoria) VALUES (?, ?, ?, ?, 'terceiro')`,
    )

    videos.forEach(([language, views], position) => insert.run(`${channelId}-${position}`, channelId, language, views))
  }

  function readCreator(channelId: string) {
    const brands = createBrandBook(readProjectSettings(EXAMPLE_COLLECTION_DIRECTORY))
    const creators = readCreators(source, createAccentRestorer({}, {}), { curatedTexts: {}, brands })

    return creators.find((creator) => creator.channelId === channelId)
  }

  it('reads a company of the category with third party videos as another type of channel', () => {
    expect(readCreator('company')).toMatchObject({ type: 'other' })
  })

  it('gives a channel of two languages the one of most of its videos', () => {
    expect(readCreator('bilingual')).toMatchObject({ language: 'en' })
  })

  it('breaks a tie between languages by the views of the videos', () => {
    expect(readCreator('tied')).toMatchObject({ language: 'en' })
  })
})
