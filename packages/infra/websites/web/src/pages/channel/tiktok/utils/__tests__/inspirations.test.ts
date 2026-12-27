import { describe, expect, it } from 'vitest'

import {
  TiktokVideoGroup,
  TiktokVideoType,
  type TiktokPagesStudy,
  type TiktokRoundData,
} from '@/api/models/tiktok-round-data'
import {
  makeTiktokAd,
  makeTiktokCompetitorAd,
  makeTiktokCreator,
  makeTiktokDescribedVideo,
  makeTiktokInsideVideo,
  makeTiktokPages,
  makeTiktokPost,
  makeTiktokRoundData,
  makeVideoId,
} from '@/pages/channel/tiktok/__tests__/tiktok-round-factory'
import { findInspirations } from '@/pages/channel/tiktok/utils/inspirations'

const ad = makeTiktokAd({ id: 'a-1' })
const creator = makeTiktokCreator()
const competitorAd = makeTiktokCompetitorAd({ id: 'shared' })
const described = makeTiktokDescribedVideo({ id: 'shared', account: null, brand: 'Otter.ai', opening: null })
const banned = makeTiktokDescribedVideo({
  id: 'banned-video',
  banned: { by: 'ASA', reason: 'misleading', country: 'Reino Unido' },
})
const bannedByGroup = makeTiktokDescribedVideo({ id: 'banned-group', group: TiktokVideoGroup.BANNED })

function makeRound(): TiktokRoundData {
  const base = makeTiktokRoundData()

  return makeTiktokRoundData({
    content: { ...base.content, ads: [ad], describedVideos: [described, banned, bannedByGroup] },
    creators: { ...base.creators, fromTool: [creator] },
    competitors: { ...base.competitors, ads: [competitorAd] },
  })
}

describe('findInspirations', () => {
  it('follows the order of the ids and says where each one came from', () => {
    const found = findInspirations(makeRound(), [creator.video.id, 'a-1'])

    expect(found).toEqual([
      {
        id: creator.video.id,
        from: 'video',
        publisher: creator.handle,
        opening: creator.video.opening,
        format: `vídeo, ${TiktokVideoType.DEMONSTRATION}`,
        caption: null,
        url: 'url' in creator.video.evidence ? creator.video.evidence.url : null,
        evidence: creator.video.evidence,
      },
      {
        id: 'a-1',
        from: 'ad',
        publisher: ad.advertiser,
        opening: ad.opening,
        format: `vídeo, ${TiktokVideoType.DEMONSTRATION}`,
        caption: null,
        url: 'url' in ad.evidence ? ad.evidence.url : null,
        evidence: ad.evidence,
      },
    ])
  })

  it('returns every occurrence of an id repeated across lists', () => {
    const found = findInspirations(makeRound(), ['shared'])

    expect(found.map((item) => [item.from, item.publisher, item.format])).toEqual([
      ['competitorAd', competitorAd.advertiser, `vídeo, ${TiktokVideoType.DEMONSTRATION}`],
      ['describedVideo', 'Otter.ai', 'screen recording'],
    ])
    expect(found[1].opening).toBeNull()
  })

  it('never brings back a banned video, nor an unknown id', () => {
    expect(findInspirations(makeRound(), ['banned-video', 'banned-group', 'nowhere'])).toEqual([])
  })

  it('keeps no link for an example source', () => {
    const base = makeRound()
    const example = makeTiktokAd({ id: 'a-2', evidence: { origin: 'example', statement: 'invented' } })
    const data = { ...base, content: { ...base.content, ads: [example] } }

    expect(findInspirations(data, ['a-2'])[0].url).toBeNull()
  })
})

const POST_ID = makeVideoId('2026-12-01T12:00:00Z', 1)
const post = makeTiktokPost({ videoId: POST_ID, account: 'otter' })

function makePagesRound(overrides: Partial<TiktokPagesStudy> = {}): TiktokRoundData {
  return {
    ...makeRound(),
    scriptVersion: 2,
    tiktokPages: makeTiktokPages({ posts: [post], insideVideos: [], ...overrides }),
  }
}

function makeInside(opening: string, item = 25) {
  return makeTiktokInsideVideo({ videoId: POST_ID, opening, item })
}

describe('findInspirations in a round with saved pages', () => {
  it('brings a saved post with its account, caption, format and link, and no evidence', () => {
    expect(findInspirations(makePagesRound(), [POST_ID])).toEqual([
      {
        id: POST_ID,
        from: 'post',
        publisher: '@otter',
        opening: null,
        caption: 'Sua ata pronta em um minuto',
        format: 'Demonstração',
        url: post.url,
        evidence: null,
      },
    ])
  })

  it('does not invent a caption or a format the post does not have', () => {
    const bare = makeTiktokPost({
      videoId: POST_ID,
      caption: { missing: 'sem legenda' },
      format: { missing: 'não lido' },
    })

    const [found] = findInspirations(makePagesRound({ posts: [bare] }), [POST_ID])

    expect([found.caption, found.format]).toEqual([null, 'post do TikTok'])
  })

  it('brings the opening of the post that was opened', () => {
    const data = makePagesRound({ insideVideos: [makeInside('Ainda anotando à mão?')] })

    expect(findInspirations(data, [POST_ID])[0].opening).toBe('Ainda anotando à mão?')
  })

  it('has no opening when the opened post has an empty one', () => {
    const data = makePagesRound({ insideVideos: [makeInside('  ')] })

    const [found] = findInspirations(data, [POST_ID])

    expect([found.opening, found.caption]).toEqual([null, 'Sua ata pronta em um minuto'])
  })

  it('reads the first sighting of a video opened twice', () => {
    const data = makePagesRound({
      insideVideos: [makeInside('Segunda leitura', 30), makeInside('Primeira leitura', 25)],
    })

    expect(findInspirations(data, [POST_ID])[0].opening).toBe('Primeira leitura')
  })

  it('mixes posts and ads in the order of the ids', () => {
    const found = findInspirations(makePagesRound(), [POST_ID, 'a-1'])

    expect(found.map((item) => item.from)).toEqual(['post', 'ad'])
  })

  it('ignores saved posts left in a round without version', () => {
    const data = { ...makePagesRound(), scriptVersion: undefined }

    expect(findInspirations(data, [POST_ID])).toEqual([])
  })
})
