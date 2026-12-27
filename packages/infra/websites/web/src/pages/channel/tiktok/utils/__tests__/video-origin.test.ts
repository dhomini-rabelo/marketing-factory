import { describe, expect, it } from 'vitest'

import {
  makeTiktokInsideVideo,
  makeTiktokPages,
  makeTiktokPost,
  makeVideoId,
} from '@/pages/channel/tiktok/__tests__/tiktok-round-factory'
import {
  readVideoOrigin,
  VIDEO_ORIGIN_LABELS,
  VIDEO_ORIGINS,
  VideoOrigin,
} from '@/pages/channel/tiktok/utils/video-origin'

const VIDEO_ID = makeVideoId('2026-12-01T12:00:00Z')

function readOriginOf(...countries: (string | { missing: string })[]) {
  const study = makeTiktokPages({
    insideVideos: countries.map((country) =>
      makeTiktokInsideVideo({ videoId: VIDEO_ID, country }),
    ),
  })

  return readVideoOrigin(study, VIDEO_ID)
}

describe('video origin', () => {
  it.each(['BR', 'br', 'Brasil', 'BRAZIL'])('reads %s as Brazil', (country) => {
    expect(readOriginOf(country).origin).toBe(VideoOrigin.BRAZIL)
  })

  it('names a two-letter country in Portuguese', () => {
    expect(readOriginOf('BR')).toEqual({ origin: VideoOrigin.BRAZIL, country: 'Brasil' })
    expect(readOriginOf('US')).toEqual({ origin: VideoOrigin.ABROAD, country: 'Estados Unidos' })
    expect(readOriginOf('pt')).toEqual({ origin: VideoOrigin.ABROAD, country: 'Portugal' })
  })

  it('keeps a written country name as it came', () => {
    expect(readOriginOf('Argentina')).toEqual({
      origin: VideoOrigin.ABROAD,
      country: 'Argentina',
    })
  })

  it.each(['EUA', 'USA', 'Reino Unido', 'United Kingdom', 'Inglaterra', 'mexico', ' Japão '])(
    'recognizes %s as a country abroad',
    (country) => {
      expect(readOriginOf(country).origin).toBe(VideoOrigin.ABROAD)
    },
  )

  it.each([
    'sem dado',
    'Sem dados',
    'não informado',
    'desconhecido',
    'não dá para saber',
    'N/A',
    'NA',
    'na',
    '-',
    'XX',
    'ZZ',
    'União Europeia',
    'São Paulo, Brasil',
  ])('never counts %s as abroad, because it is not a country', (text) => {
    expect(readOriginOf(text)).toEqual({ origin: VideoOrigin.UNCONFIRMED, country: null })
  })

  it('still reads Namibia written in full', () => {
    expect(readOriginOf('Namíbia')).toEqual({ origin: VideoOrigin.ABROAD, country: 'Namíbia' })
  })

  it('takes the country from a later record when an earlier text is not a country', () => {
    expect(readOriginOf('sem dado', 'US').country).toBe('Estados Unidos')
  })

  it('leaves the country unconfirmed when the video page does not inform it', () => {
    const unconfirmed = { origin: VideoOrigin.UNCONFIRMED, country: null }

    expect(readOriginOf({ missing: 'página sem lugar' })).toEqual(unconfirmed)
    expect(readOriginOf()).toEqual(unconfirmed)
  })

  it('never takes the country from a Portuguese caption or language', () => {
    const study = makeTiktokPages({
      posts: [
        makeTiktokPost({
          videoId: VIDEO_ID,
          caption: 'Ata de reunião em português do Brasil',
          hashtags: ['brasil'],
        }),
      ],
      insideVideos: [],
    })

    expect(readVideoOrigin(study, VIDEO_ID).origin).toBe(VideoOrigin.UNCONFIRMED)
  })

  it('takes the first record that informs a country', () => {
    expect(readOriginOf({ missing: 'sem lugar' }, 'US', 'BR').country).toBe('Estados Unidos')
  })

  it('ignores the country of another video', () => {
    const study = makeTiktokPages({
      insideVideos: [makeTiktokInsideVideo({ videoId: makeVideoId('2026-11-01T12:00:00Z') })],
    })

    expect(readVideoOrigin(study, VIDEO_ID).origin).toBe(VideoOrigin.UNCONFIRMED)
  })

  it('lists Brazil, abroad and unconfirmed with their labels', () => {
    expect(VIDEO_ORIGINS.map((origin) => VIDEO_ORIGIN_LABELS[origin])).toEqual([
      'Brasil',
      'Exterior',
      'País não confirmado',
    ])
  })
})
