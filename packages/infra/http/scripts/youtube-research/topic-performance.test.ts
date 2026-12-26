import type { YoutubeTopicVideo } from '@domain/competitor-analysis'
import { describe, expect, it } from 'vitest'
import { measurePerformance, PerformanceInput, summarizeTopicVideos } from './topic-performance'

const REFERENCE_DAY = '2026-12-24'

function daysBefore(days: number) {
  return new Date(Date.parse(REFERENCE_DAY) - days * 24 * 60 * 60 * 1000).toISOString().slice(0, 10)
}

function measure(input: Partial<PerformanceInput>) {
  return measurePerformance(
    {
      views: 5000,
      subscribers: null,
      publishedAt: daysBefore(100),
      isDateApproximate: false,
      channelList: { size: 10, medianViews: 1000 },
      likes: null,
      comments: null,
      ...input,
    },
    REFERENCE_DAY,
  )
}

function makeVideo(overrides: Partial<YoutubeTopicVideo>): YoutubeTopicVideo {
  return {
    id: 'video',
    topicId: 'topic',
    secondaryTopicIds: [],
    source: 'record',
    title: 'Título',
    channelName: 'Canal',
    channelId: 'channel',
    language: 'pt',
    views: 100,
    subscribers: null,
    publishedAt: null,
    isDateApproximate: false,
    durationSeconds: null,
    viewsPerDay: null,
    timesChannelMedian: null,
    viewsPerSubscriber: null,
    likesPerThousandViews: null,
    commentsPerThousandViews: null,
    type: null,
    hook: null,
    about: null,
    aboutSource: null,
    verdict: 'no_baseline',
    ...overrides,
  }
}

describe('measurePerformance', () => {
  it('says it is too early to judge a video with 59 days', () => {
    expect(measure({ publishedAt: daysBefore(59) }).verdict).toBe('too_early')
  })

  it('judges a video with 60 days', () => {
    expect(measure({ publishedAt: daysBefore(60) }).verdict).toBe('performed')
  })

  it('does not count a video with 999 views as performed', () => {
    expect(measure({ views: 999, channelList: { size: 10, medianViews: 100 } }).verdict).toBe('middle')
  })

  it('counts a video with 1000 views above the channel as performed', () => {
    expect(measure({ views: 1000, channelList: { size: 10, medianViews: 100 } }).verdict).toBe('performed')
  })

  it('does not count exactly 3 times the channel median as performed', () => {
    expect(measure({ views: 3000 })).toMatchObject({ timesChannelMedian: 3, verdict: 'middle' })
  })

  it('counts more than 3 times the channel median as performed', () => {
    expect(measure({ views: 3010 })).toMatchObject({ timesChannelMedian: 3.01, verdict: 'performed' })
  })

  it('does not count exactly 0.5 views per subscriber as performed', () => {
    expect(measure({ views: 1000, subscribers: 2000, channelList: null })).toMatchObject({
      viewsPerSubscriber: 0.5,
      verdict: 'middle',
    })
  })

  it('counts more than 0.5 views per subscriber as performed', () => {
    expect(measure({ views: 1020, subscribers: 2000, channelList: null })).toMatchObject({
      viewsPerSubscriber: 0.51,
      verdict: 'performed',
    })
  })

  it('keeps a video with exactly 0.2 views per subscriber in the middle', () => {
    expect(measure({ views: 200, subscribers: 1000, channelList: null })).toMatchObject({
      viewsPerSubscriber: 0.2,
      verdict: 'middle',
    })
  })

  it('counts less than 0.2 views per subscriber as underperformed', () => {
    expect(measure({ views: 190, subscribers: 1000, channelList: null })).toMatchObject({
      viewsPerSubscriber: 0.19,
      verdict: 'underperformed',
    })
  })

  it('counts exactly 1 time the channel median as underperformed', () => {
    expect(measure({ views: 1000 }).verdict).toBe('underperformed')
  })

  it('keeps more than 1 time the channel median in the middle', () => {
    expect(measure({ views: 1010 }).verdict).toBe('middle')
  })

  it('does not use the median of a channel list with 9 videos', () => {
    expect(measure({ channelList: { size: 9, medianViews: 1000 } })).toMatchObject({
      timesChannelMedian: null,
      verdict: 'no_baseline',
    })
  })

  it('says the date is missing when there is something to compare with', () => {
    expect(measure({ publishedAt: null })).toMatchObject({ viewsPerDay: null, verdict: 'no_date' })
  })

  it('has no views per day before the video completes 7 days', () => {
    expect(measure({ publishedAt: daysBefore(6) }).viewsPerDay).toBeNull()
  })

  it('has views per day from 7 days on', () => {
    expect(measure({ publishedAt: daysBefore(7), views: 700 }).viewsPerDay).toBe(100)
  })

  it('has views per day with an approximate date of 364 days', () => {
    const input = { publishedAt: daysBefore(364), isDateApproximate: true, views: 3640 }

    expect(measure(input).viewsPerDay).toBe(10)
  })

  it('has no views per day with an approximate date of 365 days', () => {
    expect(measure({ publishedAt: daysBefore(365), isDateApproximate: true }).viewsPerDay).toBeNull()
  })

  it('has views per day with an exact date of 365 days', () => {
    expect(measure({ publishedAt: daysBefore(365), views: 3650 }).viewsPerDay).toBe(10)
  })

  it('takes 0 views as a measured value', () => {
    expect(measure({ views: 0, subscribers: 100, likes: 0, comments: 0 })).toEqual({
      viewsPerDay: 0,
      timesChannelMedian: 0,
      viewsPerSubscriber: 0,
      likesPerThousandViews: null,
      commentsPerThousandViews: null,
      verdict: 'underperformed',
    })
  })

  it('measures nothing and compares with nothing when the views are missing', () => {
    expect(measure({ views: null, subscribers: 100 })).toEqual({
      viewsPerDay: null,
      timesChannelMedian: null,
      viewsPerSubscriber: null,
      likesPerThousandViews: null,
      commentsPerThousandViews: null,
      verdict: 'no_baseline',
    })
  })
})

describe('summarizeTopicVideos', () => {
  function videosWith(count: number, overrides: Partial<YoutubeTopicVideo>) {
    return Array.from({ length: count }, (_, position) => makeVideo({ id: `video-${position}`, ...overrides }))
  }

  it('has no median of a language with 2 videos', () => {
    const [portuguese] = summarizeTopicVideos(videosWith(2, { viewsPerDay: 5 })).languages

    expect(portuguese).toMatchObject({ videos: 2, medianViews: null, medianViewsPerDay: null })
  })

  it('has the median of a language from 3 videos on, counting 0 views', () => {
    const videos = [makeVideo({ views: 0 }), makeVideo({ views: 0 }), makeVideo({ views: 90 })]

    expect(summarizeTopicVideos(videos).languages[0]).toMatchObject({ videos: 3, medianViews: 0 })
  })

  it('has no median of times the channel with 4 measured videos', () => {
    const summary = summarizeTopicVideos(videosWith(4, { timesChannelMedian: 2 }))

    expect(summary).toMatchObject({ medianTimesChannel: null, timesChannelSample: 4 })
  })

  it('has the median of times the channel from 5 measured videos on', () => {
    const summary = summarizeTopicVideos(videosWith(5, { timesChannelMedian: 2 }))

    expect(summary).toMatchObject({ medianTimesChannel: 2, timesChannelSample: 5 })
  })
})
