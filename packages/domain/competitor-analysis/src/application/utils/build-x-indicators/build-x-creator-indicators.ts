import {
  XIndicator,
  XIndicatorUnit,
} from '@domain/competitor-analysis/application/utils/build-x-indicators/x-indicator'
import {
  countXDays,
  makeXIndicator,
  measureXMedian,
} from '@domain/competitor-analysis/application/utils/build-x-indicators/x-measure'
import type {
  XCreatorVideo,
  XCreatorsDocument,
  XVideoApproach,
} from '@domain/competitor-analysis/enterprise/entities/x-round-document'

const SETTLING_DAYS = 7

export function buildXCreatorApproachIndicators(input: {
  document: XCreatorsDocument
  approaches: XVideoApproach[]
}): XIndicator[] {
  const videos = input.document.creators.flatMap((creator) => creator.videos)

  return input.approaches.flatMap((approach) => {
    const prefix = `creators/approach/${approach}`
    const matching = videos.filter((video) => video.approach === approach)
    const settled = matching.filter(
      (video) => countXDays(video.publishedAt, input.document.collectedAt) >= SETTLING_DAYS,
    )
    const median = (metric: 'views' | 'replies' | 'bookmarks') =>
      makeXIndicator({
        key: `${prefix}/${metric}`,
        unit: XIndicatorUnit.COUNT,
        measure: measureXMedian(settled.map((video) => video.metrics[metric])),
        isAboutPosts: true,
      })

    return [
      makeXIndicator({
        key: `${prefix}/videos`,
        unit: XIndicatorUnit.COUNT,
        measure: { value: matching.length, sample: videos.length },
      }),
      median('views'),
      median('replies'),
      median('bookmarks'),
      makeXIndicator({
        key: `${prefix}/bookmarksPerThousandViews`,
        unit: XIndicatorUnit.RATIO,
        measure: measureXMedian(settled.map(getBookmarksPerThousandViews)),
        isAboutPosts: true,
      }),
    ]
  })
}

function getBookmarksPerThousandViews(video: XCreatorVideo): number | null {
  const { bookmarks, views } = video.metrics

  return bookmarks === null || !views ? null : (bookmarks * 1000) / views
}
