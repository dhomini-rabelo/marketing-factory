import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { DatabaseSync } from 'node:sqlite'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { createResearchSource } from '../fixtures/youtube-research-source'
import { readVideoTypes } from './read-market'
import { ResearchSource } from './research-source'

describe('readVideoTypes', () => {
  let directory: string
  let source: ResearchSource

  beforeAll(() => {
    directory = mkdtempSync(join(tmpdir(), 'marketing-factory-market-'))
    const path = join(directory, 'research.sqlite')
    createResearchSource(path, [{ videoId: 'video-1', position: 1, text: 'quanto custa?', likes: 0 }])
    const database = new DatabaseSync(path)
    database.exec(`
      INSERT INTO v_r_base VALUES ('video-2', 'Depoimento', 'channel-1', 'Canal de exemplo', 10, '2026-05-02', 'pt',
        'depoimento', NULL, 'nenhum_sinal', '', NULL, 'terceiro');
      INSERT INTO v_r_base VALUES ('video-3', 'Outro', 'channel-1', 'Canal de exemplo', 30, '2026-05-02', 'pt',
        'outro', NULL, 'nenhum_sinal', '', NULL, 'terceiro')`)
    database.close()
    source = new ResearchSource(path)
  })

  afterAll(() => {
    source.close()
    rmSync(directory, { recursive: true, force: true })
  })

  it('counts testimonials and other videos in a single row per language', () => {
    const others = readVideoTypes(source, '2025').filter(({ type }) => type === 'other')

    expect(others).toEqual([expect.objectContaining({ language: 'pt', videos: 2, medianViews: 20 })])
  })
})
