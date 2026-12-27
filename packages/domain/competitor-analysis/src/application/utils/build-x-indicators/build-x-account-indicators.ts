import type { XAccount } from '@domain/competitor-analysis/application/utils/build-x-indicators/analyze-x-account'
import {
  XIndicator,
  XIndicatorNote,
  XIndicatorUnit,
} from '@domain/competitor-analysis/application/utils/build-x-indicators/x-indicator'
import {
  XMeasure,
  countXDays,
  makeXIndicator,
  measureXMedian,
} from '@domain/competitor-analysis/application/utils/build-x-indicators/x-measure'
import {
  collectXValueLabels,
  normalizeXValue,
} from '@domain/competitor-analysis/application/utils/build-x-indicators/x-value-labels'
import {
  XMentionStance,
  XPostSource,
  XStage,
  XStageStatus,
} from '@domain/competitor-analysis/enterprise/entities/x-competitor-data'

const WEEK_DAYS = 7
const TOP_QUARTER_RANK = 3

export function buildXAccountIndicators(
  prefix: string,
  account: XAccount,
  sameAccounts: XAccount[],
): XIndicator[] {
  const followers = account.data.profile.followers

  return [
    makeXIndicator({
      key: `${prefix}/followers`,
      unit: XIndicatorUnit.COUNT,
      measure: {
        value: followers,
        sample: followers === null ? 0 : 1,
        missingNote: account.data.profile.handle
          ? XIndicatorNote.NOT_SHOWN
          : XIndicatorNote.NOT_CALCULATED,
      },
    }),
    makeXIndicator({
      key: `${prefix}/postsPerWeek`,
      unit: XIndicatorUnit.PER_WEEK,
      measure: measureXPostsPerWeek(account),
      isAboutPosts: true,
    }),
    makeXIndicator({
      key: `${prefix}/medianInteractions`,
      unit: XIndicatorUnit.COUNT,
      measure: account.medianInteractions,
      isAboutPosts: true,
    }),
    makeXIndicator({
      key: `${prefix}/medianViews`,
      unit: XIndicatorUnit.COUNT,
      measure: measureXMedianViews(account),
      isAboutPosts: true,
    }),
    makeXIndicator({
      key: `${prefix}/medianBookmarks`,
      unit: XIndicatorUnit.COUNT,
      measure: measureXMedian(account.base.map(({ post }) => post.metrics.bookmarks)),
      isAboutPosts: true,
    }),
    ...buildStanceIndicators(prefix, account),
    ...buildYearIndicators(prefix, account, sameAccounts),
  ]
}

export function measureXMedianViews(account: XAccount): XMeasure {
  return measureXMedian(account.base.map(({ post }) => post.metrics.views))
}

export function measureXPostsPerWeek(account: XAccount): XMeasure {
  const { recent, stages, posts } = account.data
  const count = posts.filter(
    (post) => post.source === XPostSource.RECENT && !post.isRepost && post.isReply !== true,
  ).length
  const isCutShort = recent.reachedLimit || recent.wasInterrupted
  const firstDay = isCutShort ? recent.oldestPostRead : recent.start
  const isUnknown =
    stages[XStage.RECENT] === XStageStatus.NOT_STARTED || !recent.isContinuous

  if (isUnknown || !firstDay || !recent.end) {
    return { value: null, sample: count }
  }

  const daysRead = countXDays(firstDay, recent.end) + 1

  return { value: (count * WEEK_DAYS) / daysRead, sample: count }
}

function buildStanceIndicators(prefix: string, account: XAccount): XIndicator[] {
  const { mentions, stages } = account.data
  const isRead = stages[XStage.MENTIONS] !== XStageStatus.NOT_STARTED

  return Object.values(XMentionStance).map((stance) =>
    makeXIndicator({
      key: `${prefix}/mentions/stance/${stance}`,
      unit: XIndicatorUnit.COUNT,
      measure: {
        value: isRead ? mentions.filter((mention) => mention.stance === stance).length : null,
        sample: mentions.length,
      },
    }),
  )
}

function buildYearIndicators(
  prefix: string,
  account: XAccount,
  sameAccounts: XAccount[],
): XIndicator[] {
  const year = account.posts.filter(
    ({ post, indicator }) =>
      !post.isRepost && post.isReply !== true && indicator.quarter !== null,
  )
  const interactions = year.map(({ indicator }) => indicator.interactions)
  const shown = interactions.filter((value) => value !== null)
  const positioned = year.filter(({ indicator }) => indicator.quarterRank !== null)
  const positionedQuarters = new Set(positioned.map(({ indicator }) => indicator.quarter))
  const top = new Set(
    positioned.filter(({ indicator }) => (indicator.quarterRank ?? 0) <= TOP_QUARTER_RANK),
  )
  const attributes = {
    opening: year.map((item) => ({ item, value: item.post.opening as string })),
    theme: year.flatMap((item) => (item.post.theme ? [{ item, value: item.post.theme }] : [])),
  }
  const themeLabels = collectXValueLabels(
    sameAccounts.flatMap((item) => item.data.themes.map((theme) => theme.name)),
  )

  return [
    makeXIndicator({
      key: `${prefix}/year/topInteractions`,
      unit: XIndicatorUnit.COUNT,
      measure: {
        value: shown.length > 0 ? Math.max(...shown) : null,
        sample: shown.length,
        missingNote:
          year.length > 0 ? XIndicatorNote.NOT_SHOWN : XIndicatorNote.NOT_CALCULATED,
      },
      isAboutPosts: true,
    }),
    ...Object.entries(attributes).flatMap(([attribute, entries]) => {
      const occurring = collectXValueLabels(entries.map((entry) => entry.value))

      return [...occurring].map(([normalized, label]) => {
        const name = attribute === 'theme' ? (themeLabels.get(normalized) ?? label) : label
        const quarters = new Set(
          entries
            .filter((entry) => top.has(entry.item))
            .filter((entry) => normalizeXValue(entry.value) === normalized)
            .map((entry) => entry.item.indicator.quarter),
        )

        return makeXIndicator({
          key: `${prefix}/year/${attribute}/${encodeURIComponent(name)}/quarters`,
          unit: XIndicatorUnit.COUNT,
          measure: {
            value: positionedQuarters.size > 0 ? quarters.size : null,
            sample: positionedQuarters.size,
          },
        })
      })
    }),
  ]
}
