import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { youtubeResearchBodySchema } from '../../src/routes/youtube-research/youtube-research-schemas'
import { createResearchSource } from '../fixtures/youtube-research-source'
import { readCompetitors } from './read-competitors'
import { ResearchSource } from './research-source'

describe('readCompetitors', () => {
  let directory: string
  let source: ResearchSource

  beforeAll(() => {
    directory = mkdtempSync(join(tmpdir(), 'marketing-factory-competitors-'))
    const path = join(directory, 'research.sqlite')
    createResearchSource(path, [{ videoId: 'video-1', position: 1, text: 'quanto custa?', likes: 0 }], {
      brandKeys: ['collected'],
      channelKeys: ['collected'],
      requestedAt: ['2026-12-23 22:00:00'],
    })
    source = new ResearchSource(path)
  })

  afterAll(() => {
    source.close()
    rmSync(directory, { recursive: true, force: true })
  })

  it.each([
    ['UCnotCollected', 'https://www.youtube.com/channel/UCnotCollected'],
    ['@not-collected', 'https://www.youtube.com/@not-collected'],
  ])('keeps the channel %s that was not collected, with its numbers as not measured', (channel, channelUrl) => {
    const competitors = readCompetitors(source, [{ key: 'missing', name: 'Missing', channel }])

    expect(competitors).toEqual([
      expect.objectContaining({
        name: 'Missing',
        channelUrl,
        subscribers: null,
        videosListed: null,
        videosReported: null,
        videosLast30Days: null,
        videosLast90Days: null,
        videosLast365Days: null,
        medianViews: null,
        maxViews: null,
        medianDurationSeconds: null,
        videos: [],
      }),
    ])
    expect(youtubeResearchBodySchema.shape.competitors.safeParse(competitors).error).toBeUndefined()
  })
})
