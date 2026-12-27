import { describe, expect, it } from 'vitest'
import { InstagramTopic } from '@/api/models/instagram'
import { listOpenTopics, listTopPosts } from '../theme-summary'
import { buildInstagramLibrary, buildInstagramPost } from './instagram-factory'

const views = (value: number | null) => ({ value, readAt: null, reason: null })

describe('instagram theme summary lists', () => {
  it('ranks only the posts with public views, most viewed first, up to ten', () => {
    const measured = Array.from({ length: 11 }, (_, index) =>
      buildInstagramPost({ code: `post-${index}`, publicPageViews: views(index) }),
    )
    const unmeasured = buildInstagramPost({ code: 'unmeasured', publicPageViews: views(null) })

    const { top, measured: measuredCount } = listTopPosts([unmeasured, ...measured])

    expect(top.map((post) => post.code)).toEqual(
      [10, 9, 8, 7, 6, 5, 4, 3, 2, 1].map((index) => `post-${index}`),
    )
    expect(measuredCount).toBe(11)
  })

  it('opens the first three themes with posts in the order sent by the API', () => {
    const topics = [
      InstagramTopic.AI_TOOLS,
      InstagramTopic.TRANSCRIPTION,
      InstagramTopic.CORPORATE_HUMOR,
      InstagramTopic.MINUTES_AND_SUMMARY,
      InstagramTopic.AI_MEETING_NOTES,
    ]
    const posts = topics
      .filter((topic) => topic !== InstagramTopic.TRANSCRIPTION)
      .map((topic) => buildInstagramPost({ code: topic, topics: [topic] }))

    expect(listOpenTopics(buildInstagramLibrary({ posts, topicOrder: topics }))).toEqual([
      InstagramTopic.AI_TOOLS,
      InstagramTopic.CORPORATE_HUMOR,
      InstagramTopic.MINUTES_AND_SUMMARY,
    ])
  })
})
