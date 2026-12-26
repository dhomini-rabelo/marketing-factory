import { ID, createID } from '@domain/base'
import type { InstagramPostCode } from '@domain/competitor-analysis/application/utils/read-post-code'
import { keepReasonsOfEmptyFields } from '@domain/competitor-analysis/application/utils/merge-measured-fields'
import type {
  InstagramHashtagRecord,
  InstagramLinkRecord,
  InstagramOpenedVideoRecord,
  InstagramPageEntry,
  InstagramProfileRecord,
  InstagramSessionBlock,
} from '@domain/competitor-analysis/application/use-cases/instagram/save-instagram-session/instagram-session-block'
import type { InstagramHashtag } from '@domain/competitor-analysis/enterprise/entities/instagram-hashtag'
import type {
  InstagramLink,
  InstagramOpenedVideo,
} from '@domain/competitor-analysis/enterprise/entities/instagram-link'
import type { InstagramProfile } from '@domain/competitor-analysis/enterprise/entities/instagram-profile'
import type {
  InstagramSession,
  InstagramSessionPage,
} from '@domain/competitor-analysis/enterprise/entities/instagram-session'

type SessionOwner = {
  collectionId: ID
  step: number
  sessionNumber: number
}

export function buildSession(owner: SessionOwner, block: InstagramSessionBlock): InstagramSession {
  const readAt = new Date(block.readAt)

  return {
    collectionId: owner.collectionId,
    step: owner.step,
    number: owner.sessionNumber,
    readAt,
    latestReadAt: readAt,
    notice: block.notice,
    missing: block.missing,
    notMeasured: block.notMeasured,
    recordCount: block.records.length,
  }
}

export function buildPage(owner: SessionOwner, page: InstagramPageEntry): InstagramSessionPage {
  return { ...owner, number: page.number, url: page.url, place: page.place }
}

export function buildHashtag(
  collectionId: ID,
  record: InstagramHashtagRecord,
): InstagramHashtag {
  return {
    collectionId,
    tag: record.tag,
    topic: record.topic,
    language: record.language ?? null,
    status: record.status,
    reason: record.reason ?? null,
  }
}

export function buildProfile(collectionId: ID, record: InstagramProfileRecord): InstagramProfile {
  const followers = record.followers ?? null
  const hasFollowers = followers !== null
  const profile = {
    collectionId,
    handle: record.handle,
    competitorId: record.competitorId ? createID(record.competitorId) : null,
    confirmationEvidence: record.confirmationEvidence ?? null,
    language: record.language ?? null,
    followers,
    followersReadAt:
      hasFollowers && record.followersReadAt ? new Date(record.followersReadAt) : null,
    followersSource: hasFollowers ? (record.followersSource ?? null) : null,
  }
  const notMeasured = keepReasonsOfEmptyFields({
    fields: profile,
    storedReasons: {},
    incomingReasons: record.notMeasured ?? {},
  })

  return { ...profile, notMeasured }
}

export function buildLink(input: {
  collectionId: ID
  record: InstagramLinkRecord
  post: InstagramPostCode
  readAt: Date
}): InstagramLink {
  const { collectionId, record, post, readAt } = input
  const videoTabViews = record.videoTabViews ?? null
  const hasVideoTabViews = videoTabViews !== null

  return {
    collectionId,
    origin: record.origin,
    source: record.source,
    code: post.code,
    position: record.position,
    format: record.format,
    videoTabViews,
    videoTabViewsReason: hasVideoTabViews ? null : (record.videoTabViewsReason ?? null),
    readAt,
    openedVideo: record.openedVideo ? buildOpenedVideo(record.openedVideo, readAt) : null,
  }
}

function buildOpenedVideo(
  record: InstagramOpenedVideoRecord,
  readAt: Date,
): InstagramOpenedVideo {
  const likesText = record.likesText ?? null
  const commentsText = record.commentsText ?? null

  return {
    author: record.author ?? null,
    publishedAtText: record.publishedAtText ?? null,
    language: record.language ?? null,
    likesText,
    commentsText,
    matchesTopic: record.matchesTopic ?? null,
    reason: record.reason ?? null,
    caption: record.caption ?? null,
    likesReadAt: likesText === null ? null : readAt,
    commentsReadAt: commentsText === null ? null : readAt,
  }
}
