import type { XCompetitorInput } from '@domain/competitor-analysis/application/types/x-competitor-input'
import type { XInput } from '@domain/competitor-analysis/application/types/x-input'
import {
  XCollectionStatus,
  XCompetitorDocument,
  XStageStatus,
} from '@domain/competitor-analysis/enterprise/entities/x-competitor-data'

type Document = XInput<XCompetitorDocument>

export function fillXCompetitorDefaults(incoming: XCompetitorInput): Document {
  return {
    ...incoming,
    stages: {
      ...incoming.stages,
      reputation: incoming.stages.reputation ?? XStageStatus.NOT_STARTED,
    },
    posts: incoming.posts.map(fillPost),
    signals: incoming.signals.map((signal) => ({ ...signal, itemUrl: signal.itemUrl ?? null })),
    mentions: incoming.mentions.map(fillMention),
    mentionSearches: incoming.mentionSearches.map((search) => ({
      ...search,
      purpose: search.purpose ?? null,
      start: search.start ?? null,
      end: search.end ?? null,
      reachedLimit: search.reachedLimit ?? null,
      outcome: search.outcome ?? null,
    })),
    brandReplySearch: fillBrandReplySearch(incoming.brandReplySearch),
    events: incoming.events ?? [],
    summary: incoming.summary.map((item) => ({ ...item, useForUs: item.useForUs ?? null })),
    representatives: incoming.representatives.map(fillRepresentative),
  }
}

export function readSavedXCompetitor(incoming: XCompetitorInput): XCompetitorDocument {
  const document = fillXCompetitorDefaults(incoming) as XCompetitorDocument
  const isCompleteWithoutReputation =
    !incoming.stages.reputation && document.status === XCollectionStatus.COMPLETE

  return isCompleteWithoutReputation
    ? { ...document, status: XCollectionStatus.PARTIAL }
    : document
}

function fillPost(post: XCompetitorInput['posts'][number]): Document['posts'][number] {
  const { replyTo } = post

  return {
    ...post,
    isReply: post.isReply ?? null,
    replyTo: replyTo
      ? {
          ...replyTo,
          text: replyTo.text ?? null,
          textPt: replyTo.textPt ?? null,
          publishedAt: replyTo.publishedAt ?? null,
        }
      : null,
  }
}

function fillMention(
  mention: XCompetitorInput['mentions'][number],
): Document['mentions'][number] {
  const { speaker, brandResponse } = mention
  const change = mention.switch

  return {
    ...mention,
    speaker: speaker ? { ...speaker, evidence: speaker.evidence ?? null } : null,
    switch: change ? { ...change, to: change.to ?? null, reason: change.reason ?? null } : null,
    brandResponse: brandResponse
      ? {
          ...brandResponse,
          by: brandResponse.by ?? null,
          date: brandResponse.date ?? null,
          url: brandResponse.url ?? null,
          text: brandResponse.text ?? null,
          textPt: brandResponse.textPt ?? null,
        }
      : null,
    eventId: mention.eventId ?? null,
  }
}

function fillBrandReplySearch(
  search: XCompetitorInput['brandReplySearch'],
): Document['brandReplySearch'] {
  if (!search) {
    return null
  }

  return {
    ...search,
    start: search.start ?? null,
    end: search.end ?? null,
    reachedLimit: search.reachedLimit ?? null,
    outcome: search.outcome ?? null,
  }
}

function fillRepresentative(
  representative: XCompetitorInput['representatives'][number],
): Document['representatives'][number] {
  return {
    ...representative,
    roleType: representative.roleType ?? null,
    reading: representative.reading ?? null,
    posts: representative.posts.map((post) => ({
      ...post,
      source: post.source ?? null,
      about: post.about ?? null,
      textPt: post.textPt ?? null,
      theme: post.theme ?? null,
      opening: post.opening ?? null,
      language: post.language ?? null,
      isThread: post.isThread ?? null,
      video: post.video ?? null,
      opened: post.opened ?? null,
      repliesRead: post.repliesRead ?? null,
      whyItWorked: post.whyItWorked ?? null,
    })),
  }
}
