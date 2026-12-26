import {
  MeasuredFieldsMerge,
  keepLatestReading,
  keepReasonsOfEmptyFields,
  mergeMeasuredFields,
} from '@domain/competitor-analysis/application/utils/merge-measured-fields'
import {
  InstagramHashtag,
  InstagramHashtagStatus,
} from '@domain/competitor-analysis/enterprise/entities/instagram-hashtag'
import type {
  InstagramLink,
  InstagramOpenedVideo,
} from '@domain/competitor-analysis/enterprise/entities/instagram-link'
import type { InstagramProfile } from '@domain/competitor-analysis/enterprise/entities/instagram-profile'
import type {
  InstagramSession,
  InstagramSessionPage,
} from '@domain/competitor-analysis/enterprise/entities/instagram-session'

export type DeliveredRow<Row> = {
  row: Row
  path: string
}

export type RowsMerge<Row> = {
  rows: Row[]
  conflictingFields: string[]
}

export function mergeRows<Row>(input: {
  stored: Row[]
  delivered: DeliveredRow<Row>[]
  readKey: (row: Row) => (string | number)[]
  merge: (stored: Row, delivered: Row) => MeasuredFieldsMerge<Row>
}): RowsMerge<Row> {
  const identify = (row: Row) => JSON.stringify(input.readKey(row))
  const rowsByKey = new Map(input.stored.map((row) => [identify(row), row]))
  const changedRows = new Map<string, Row>()

  const conflictingFields = input.delivered.flatMap(({ row, path }) => {
    const key = identify(row)
    const storedRow = rowsByKey.get(key)
    const result = storedRow
      ? input.merge(storedRow, row)
      : { merged: row, conflictingFields: [] }

    rowsByKey.set(key, result.merged)
    changedRows.set(key, result.merged)

    return result.conflictingFields.map((field) => `${path}.${field}`)
  })

  return { rows: [...changedRows.values()], conflictingFields }
}

export function mergeSession(
  stored: InstagramSession | null,
  delivered: InstagramSession,
): InstagramSession {
  if (!stored) {
    return delivered
  }

  const readAtDifference = delivered.latestReadAt.getTime() - stored.latestReadAt.getTime()
  const isDeliveryNewer = readAtDifference > 0
  const isDeliveryAsBig = readAtDifference === 0 && delivered.recordCount >= stored.recordCount
  const isDeliveryLatest = isDeliveryNewer || isDeliveryAsBig
  const latest = isDeliveryLatest ? delivered : stored

  return { ...latest, readAt: stored.readAt }
}

export function mergePage(
  stored: InstagramSessionPage,
  delivered: InstagramSessionPage,
): MeasuredFieldsMerge<InstagramSessionPage> {
  const { url, place } = delivered

  return mergeMeasuredFields({ stored, incoming: { url, place } })
}

export function mergeHashtag(
  stored: InstagramHashtag,
  delivered: InstagramHashtag,
): MeasuredFieldsMerge<InstagramHashtag> {
  const { topic, language, status, reason } = delivered
  const isStoredNotOpened = stored.status === InstagramHashtagStatus.NOT_OPENED
  const isDeliveryNotOpened = status === InstagramHashtagStatus.NOT_OPENED
  const openingReason = isDeliveryNotOpened ? (reason ?? stored.reason) : reason
  const current = isStoredNotOpened ? { ...stored, status, reason: openingReason } : stored
  const openingResult = isDeliveryNotOpened ? {} : { status, reason }

  return mergeMeasuredFields({
    stored: current,
    incoming: { topic, language, ...openingResult },
  })
}

export function mergeProfile(
  stored: InstagramProfile,
  delivered: InstagramProfile,
): MeasuredFieldsMerge<InstagramProfile> {
  const { competitorId, confirmationEvidence, language } = delivered
  const { merged, conflictingFields } = mergeMeasuredFields({
    stored,
    incoming: { competitorId, confirmationEvidence, language },
  })
  const followers = keepLatestReading(readFollowers(stored), readFollowers(delivered))
  const profile = {
    ...merged,
    followers: followers.value,
    followersReadAt: followers.readAt,
    followersSource: followers.source,
  }
  const notMeasured = keepReasonsOfEmptyFields({
    fields: profile,
    storedReasons: stored.notMeasured,
    incomingReasons: delivered.notMeasured,
  })

  return { merged: { ...profile, notMeasured }, conflictingFields }
}

export function mergeLink(
  stored: InstagramLink,
  delivered: InstagramLink,
): MeasuredFieldsMerge<InstagramLink> {
  const { merged, conflictingFields } = mergeMeasuredFields({
    stored,
    incoming: { format: delivered.format },
  })
  const views = keepLatestReading(readVideoTabViews(stored), readVideoTabViews(delivered))
  const openedVideo = mergeOpenedVideo(stored.openedVideo, delivered.openedVideo)
  const reason = delivered.videoTabViewsReason ?? stored.videoTabViewsReason

  return {
    merged: {
      ...merged,
      position: views.position,
      videoTabViews: views.value,
      videoTabViewsReason: views.value === null ? reason : null,
      readAt: views.readAt,
      openedVideo: openedVideo.merged,
    },
    conflictingFields: [
      ...conflictingFields,
      ...openedVideo.conflictingFields.map((field) => `openedVideo.${field}`),
    ],
  }
}

function mergeOpenedVideo(
  stored: InstagramOpenedVideo | null,
  delivered: InstagramOpenedVideo | null,
): MeasuredFieldsMerge<InstagramOpenedVideo | null> {
  if (!stored || !delivered) {
    return { merged: stored ?? delivered, conflictingFields: [] }
  }

  const { author, publishedAtText, language, matchesTopic, reason, caption } = delivered
  const { merged, conflictingFields } = mergeMeasuredFields({
    stored,
    incoming: { author, publishedAtText, language, matchesTopic, reason, caption },
  })
  const likes = keepLatestReading(
    { value: stored.likesText, readAt: stored.likesReadAt },
    { value: delivered.likesText, readAt: delivered.likesReadAt },
  )
  const comments = keepLatestReading(
    { value: stored.commentsText, readAt: stored.commentsReadAt },
    { value: delivered.commentsText, readAt: delivered.commentsReadAt },
  )

  return {
    merged: {
      ...merged,
      likesText: likes.value,
      likesReadAt: likes.readAt,
      commentsText: comments.value,
      commentsReadAt: comments.readAt,
    },
    conflictingFields,
  }
}

function readFollowers(profile: InstagramProfile) {
  return {
    value: profile.followers,
    readAt: profile.followersReadAt,
    source: profile.followersSource,
  }
}

function readVideoTabViews(link: InstagramLink) {
  return { value: link.videoTabViews, readAt: link.readAt, position: link.position }
}
