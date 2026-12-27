import type { YoutubeTopic, YoutubeTopicVideo, YoutubeTopics } from '@/api/models/youtube-research-topics'
import { countJudged } from '@/pages/youtube/utils/topic-overview'
import { sortTopics } from '@/pages/youtube/utils/topic-table-order'
import { selectTopicVideos } from '@/pages/youtube/utils/topic-video-order'

export const MINIMUM_JUDGED_VIDEOS = 5
const MAXIMUM_TOPIC_HIGHLIGHTS = 5

export type TopicHighlight = {
  topic: YoutubeTopic
  judged: number
  bestVideo: YoutubeTopicVideo
}

export function selectTopicHighlights({ topics, videos }: YoutubeTopics): TopicHighlight[] {
  return sortTopics(topics, 'Renderam')
    .filter((topic) => countJudged(topic.verdicts) >= MINIMUM_JUDGED_VIDEOS && topic.verdicts.performed > 0)
    .slice(0, MAXIMUM_TOPIC_HIGHLIGHTS)
    .flatMap((topic) => {
      const topicVideos = videos.filter((video) => video.topicId === topic.id)
      const [bestVideo] = selectTopicVideos(topicVideos, { verdict: 'performed', language: 'all', order: 'performance' })

      return bestVideo ? [{ topic, judged: countJudged(topic.verdicts), bestVideo }] : []
    })
}
