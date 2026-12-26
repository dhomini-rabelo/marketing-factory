import { describe, expect, it } from 'vitest'

import {
  TiktokVideoGroup,
  TiktokVideoType,
  type TiktokRoundData,
} from '@/api/models/tiktok-round-data'
import {
  makeTiktokAd,
  makeTiktokCompetitorAd,
  makeTiktokCreator,
  makeTiktokDescribedVideo,
  makeTiktokRoundData,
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
        evidence: creator.video.evidence,
      },
      {
        id: 'a-1',
        from: 'ad',
        publisher: ad.advertiser,
        opening: ad.opening,
        format: `vídeo, ${TiktokVideoType.DEMONSTRATION}`,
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
})
