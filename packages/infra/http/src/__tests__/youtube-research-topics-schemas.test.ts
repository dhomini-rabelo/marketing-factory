import { describe, expect, it } from 'vitest'
import type { YoutubeTopics } from '@domain/competitor-analysis'
import {
  makeYoutubeTopic,
  makeYoutubeTopics,
  makeYoutubeTopicVideo,
} from '@domain/competitor-analysis/application/__tests__/factories/youtube-research-topics'
import { youtubeTopicsSchema } from '@infra/http/routes/youtube-research/youtube-research-topics-schemas'

type Change = (data: YoutubeTopics) => unknown

const otherTopic = makeYoutubeTopic({
  id: 'outro-tema',
  reading: null,
  videos: 0,
  channels: 0,
  verdicts: { performed: 0, middle: 0, underperformed: 0, too_early: 0, no_date: 0, no_baseline: 0 },
})

function readIssuePaths(change: Change) {
  const data = structuredClone(makeYoutubeTopics({ topics: [makeYoutubeTopic(), structuredClone(otherTopic)] }))
  change(data)
  const result = youtubeTopicsSchema.safeParse(data)

  return result.success ? [] : result.error.issues.map((issue) => issue.path.join('.'))
}

describe('youtubeTopicsSchema', () => {
  it('accepts the topics and gives them back unchanged', () => {
    const data = makeYoutubeTopics()

    expect(youtubeTopicsSchema.parse(data)).toEqual(data)
  })

  it.each<[string, Change]>([
    ['a video with another topic as secondary', (data) => (data.videos[0].secondaryTopicIds = ['outro-tema'])],
    ['a topic without reading', (data) => (data.topics[0].reading = null)],
    [
      'a search result without the data of a record',
      (data) =>
        Object.assign(data.videos[0], {
          source: 'search_result',
          channelId: null,
          type: null,
          views: null,
          about: null,
          aboutSource: null,
        }),
    ],
  ])('accepts %s', (_description, change) => {
    expect(readIssuePaths(change)).toEqual([])
  })

  it.each<[string, Change, string]>([
    ['a repeated topic id', (data) => (data.topics[1] = structuredClone(data.topics[0])), 'topics.1.id'],
    ['a video of a topic that does not exist', (data) => data.videos.push(makeYoutubeTopicVideo({ id: 'solto', topicId: 'nenhum' })), 'videos.1.topicId'],
    ['a secondary topic that does not exist', (data) => (data.videos[0].secondaryTopicIds = ['nenhum']), 'videos.0.secondaryTopicIds.0'],
    ['three secondary topics', (data) => (data.videos[0].secondaryTopicIds = ['outro-tema', 'outro-tema', 'outro-tema']), 'videos.0.secondaryTopicIds'],
    ['a reading about a video that does not exist', (data) => (data.topics[0].reading!.videoIds = ['nenhum']), 'topics.0.reading.videoIds.0'],
    ['a reading about a video of another topic', (data) => (data.topics[1].reading = { text: 'Leitura.', certainty: 'low', videoIds: ['video-do-tema'] }), 'topics.1.reading.videoIds.0'],
    ['a reading without videos', (data) => (data.topics[0].reading!.videoIds = []), 'topics.0.reading.videoIds'],
    ['a reading with eleven videos', (data) => (data.topics[0].reading!.videoIds = Array<string>(11).fill('video-do-tema')), 'topics.0.reading.videoIds'],
    ['verdicts that do not add up to the videos', (data) => (data.topics[0].verdicts.middle = 1), 'topics.0.verdicts'],
    ['a verdict left out', (data) => Reflect.deleteProperty(data.topics[0].verdicts, 'no_date'), 'topics.0.verdicts.no_date'],
    ['a language repeated', (data) => (data.topics[0].languages[1].language = 'pt'), 'topics.0.languages'],
    ['an unknown field in a video', (data) => Object.assign(data.videos[0], { author: 'someone' }), 'videos.0'],
  ])('refuses %s', (_description, change, path) => {
    expect(readIssuePaths(change)).toEqual([path])
  })

  it('refuses a number of videos that is not the number listed in the topic', () => {
    const paths = readIssuePaths((data) => {
      data.topics[0].videos = 2
      data.topics[0].verdicts.middle = 1
    })

    expect(paths).toEqual(['topics.0.videos'])
  })

  it('refuses a repeated video id', () => {
    const paths = readIssuePaths((data) => {
      data.videos.push(makeYoutubeTopicVideo())
      data.topics[0].videos = 2
      data.topics[0].verdicts.performed = 2
    })

    expect(paths).toEqual(['videos.1.id'])
  })

  it('refuses more than sixty topics', () => {
    const paths = readIssuePaths((data) => {
      data.topics.push(...Array.from({ length: 59 }, (_, position) => ({ ...otherTopic, id: `tema-${position}` })))
    })

    expect(paths).toEqual(['topics'])
  })
})
