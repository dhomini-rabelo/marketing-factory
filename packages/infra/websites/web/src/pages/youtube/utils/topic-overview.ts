import type { YoutubeTopicVerdict, YoutubeTopicVideo, YoutubeTopics } from '@/api/models/youtube-research-topics'

export function countJudged(verdicts: Record<YoutubeTopicVerdict, number>): number {
  return verdicts.performed + verdicts.middle + verdicts.underperformed
}

function isJudged(video: YoutubeTopicVideo): boolean {
  return video.verdict === 'performed' || video.verdict === 'middle' || video.verdict === 'underperformed'
}

export function buildTopicsOverview({ topics, videos }: YoutubeTopics) {
  return {
    topics: topics.length,
    videos: videos.length,
    channels: new Set(videos.map((video) => video.channelId ?? video.channelName)).size,
    judged: videos.filter(isJudged).length,
  }
}

export function buildTopicGaps({ videos, offTopicVideos, officialVideos }: YoutubeTopics) {
  const count = (matches: (video: YoutubeTopicVideo) => boolean) => videos.filter(matches).length

  return {
    videos: videos.length,
    approximateDates: count((video) => video.publishedAt !== null && video.isDateApproximate),
    withoutDate: count((video) => video.publishedAt === null),
    tooEarly: count((video) => video.verdict === 'too_early'),
    judgementWithoutDate: count((video) => video.verdict === 'no_date'),
    withoutBaseline: count((video) => video.verdict === 'no_baseline'),
    withoutChannelMedian: count((video) => video.timesChannelMedian === null),
    withoutSubscribers: count((video) => video.subscribers === null),
    withoutLikes: count((video) => video.likesPerThousandViews === null),
    searchResultOnly: count((video) => video.source === 'search_result'),
    offTopicVideos,
    officialVideos,
  }
}
