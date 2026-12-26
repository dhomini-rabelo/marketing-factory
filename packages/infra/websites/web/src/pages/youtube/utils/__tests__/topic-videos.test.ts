import { describe, expect, it } from 'vitest'
import { TOPICS, makeSearchResultVideo, makeTopicVideo } from '@/pages/youtube/__tests__/utils/topics-fixture'
import { buildTopicGaps, buildTopicsOverview } from '@/pages/youtube/utils/topic-overview'
import { sortTopics } from '@/pages/youtube/utils/topic-table-order'
import { selectTopicVideos, type TopicVideoSelection } from '@/pages/youtube/utils/topic-video-order'
import {
  explainMissingChannelMedian,
  explainMissingDetail,
  explainMissingViewsPerDay,
  formatRatio,
  formatTopicDate,
} from '@/pages/youtube/utils/topic-video-values'

const ALL: TopicVideoSelection = { verdict: 'all', language: 'all', order: 'performance' }

const VIDEOS = [
  makeSearchResultVideo('unknown'),
  makeTopicVideo('early', { verdict: 'too_early', views: 100, publishedAt: '2026-12-01', viewsPerDay: 4 }),
  makeTopicVideo('low', { verdict: 'underperformed', views: 900, language: 'en' }),
  makeTopicVideo('good', { timesChannelMedian: 4, views: 2000, publishedAt: '2026-01-01', viewsPerDay: 6 }),
  makeTopicVideo('best', { timesChannelMedian: 8, views: 1500, publishedAt: '2026-03-01', viewsPerDay: 5 }),
]

function listIds(selection: Partial<TopicVideoSelection>) {
  return selectTopicVideos(VIDEOS, { ...ALL, ...selection }).map((video) => video.id)
}

describe('topic video selection', () => {
  it('orders by performance with the verdict first and the channel multiple second', () => {
    expect(listIds({})).toEqual(['best', 'good', 'low', 'early', 'unknown'])
  })

  it('orders by views, views per day and date with the missing values last', () => {
    expect(listIds({ order: 'views' })).toEqual(['good', 'best', 'low', 'early', 'unknown'])
    expect(listIds({ order: 'viewsPerDay' })).toEqual(['low', 'good', 'best', 'early', 'unknown'])
    expect(listIds({ order: 'recent' })).toEqual(['early', 'low', 'best', 'good', 'unknown'])
  })

  it('filters by verdict and language together', () => {
    expect(listIds({ verdict: 'performed' })).toEqual(['best', 'good'])
    expect(listIds({ verdict: 'underperformed', language: 'en' })).toEqual(['low'])
    expect(listIds({ verdict: 'underperformed', language: 'pt' })).toEqual([])
  })
})

describe('topic numbers', () => {
  it('counts videos, channels and the ones that can be judged from the document', () => {
    expect(buildTopicsOverview(TOPICS)).toEqual({ topics: 3, videos: 34, channels: 34, judged: 3 })
  })

  it('counts the gaps', () => {
    expect(buildTopicGaps(TOPICS)).toMatchObject({
      approximateDates: 1,
      withoutDate: 1,
      tooEarly: 30,
      withoutBaseline: 1,
      withoutChannelMedian: 31,
      offTopicVideos: 12,
      officialVideos: 4,
    })
  })

  it('sorts the topics by each column', () => {
    const listNames = (column: Parameters<typeof sortTopics>[1]) => sortTopics(TOPICS.topics, column).map((topic) => topic.id)

    expect(listNames('Vídeos')).toEqual(['consent', 'notas', 'vazio'])
    expect(listNames('Renderam')).toEqual(['notas', 'consent', 'vazio'])
    expect(listNames('Contra o normal do canal')).toEqual(['notas', 'consent', 'vazio'])
  })
})

describe('topic video values', () => {
  it('writes an approximate date by month and an exact one by day', () => {
    expect(formatTopicDate('2026-10-03', true)).toBe('por volta de out. 2026')
    expect(formatTopicDate('2026-10-03', false)).toBe('03/10/2026')
  })

  it('keeps small ratios visible', () => {
    expect([formatRatio(4.23), formatRatio(0.03), formatRatio(0.001)]).toEqual(['4,2', '0,03', 'menos de 0,01'])
  })

  it('says why a value is missing', () => {
    const search = makeSearchResultVideo('search')

    expect(explainMissingDetail(search)).toBe('Só o resultado da busca foi lido')
    expect(explainMissingViewsPerDay(makeTopicVideo('approximate', { isDateApproximate: true }))).toBe(
      'A data é aproximada demais para a conta por dia',
    )
    expect(explainMissingChannelMedian(makeTopicVideo('no-list'))).toBe('Canal sem lista de vídeos coletada')
  })
})
