import { describe, expect, it } from 'vitest'
import {
  makeXMention,
  makeXPost,
  makeXRepresentative,
  makeXRepresentativePost,
} from '@domain/competitor-analysis/application/__tests__/factories/x-competitor'
import {
  makeXCompetitorDocument,
  makeXSignal,
} from '@domain/competitor-analysis/application/__tests__/factories/x-round'
import type { XCompetitorInput } from '@domain/competitor-analysis/application/types/x-competitor-input'
import {
  fillXCompetitorDefaults,
  readSavedXCompetitor,
} from '@domain/competitor-analysis/application/utils/fill-x-competitor-defaults'
import {
  XCollectionStatus,
  XCompetitorDocument,
  XMentionStance,
  XSearchStatus,
  XStageStatus,
} from '@domain/competitor-analysis/enterprise/entities/x-competitor-data'

function makeCurrentDocument(): XCompetitorDocument {
  return makeXCompetitorDocument({
    posts: [makeXPost()],
    signals: [makeXSignal({ id: 's1' })],
    mentions: [makeXMention({ stance: XMentionStance.CRITICISM })],
    mentionSearches: [
      {
        query: 'acme',
        status: XSearchStatus.DONE,
        resultsRead: 1,
        valid: 1,
        purpose: null,
        start: null,
        end: null,
        reachedLimit: null,
        outcome: null,
      },
    ],
    summary: [{ claim: 'Claim', evidenceUrls: [], useForUs: null }],
    representatives: [makeXRepresentative({ posts: [makeXRepresentativePost()] })],
  })
}

function omit<Value extends object>(value: Value, keys: string[]): Value {
  return Object.fromEntries(
    Object.entries(value).filter(([key]) => !keys.includes(key)),
  ) as Value
}

function makeOldDocument(overrides: Partial<XCompetitorDocument> = {}): XCompetitorInput {
  const document = { ...makeCurrentDocument(), ...overrides }
  const old = omit(document, ['brandReplySearch', 'events'])

  return {
    ...old,
    stages: omit(document.stages, ['reputation']),
    posts: document.posts.map((post) => omit(post, ['isReply', 'replyTo'])),
    signals: document.signals.map((signal) => omit(signal, ['itemUrl'])),
    mentions: document.mentions.map((mention) =>
      omit(mention, ['speaker', 'switch', 'brandResponse', 'eventId']),
    ),
    mentionSearches: document.mentionSearches.map((search) =>
      omit(search, ['purpose', 'start', 'end', 'reachedLimit', 'outcome']),
    ),
    summary: document.summary.map((item) => omit(item, ['useForUs'])),
    representatives: document.representatives.map((representative) => ({
      ...omit(representative, ['roleType', 'reading']),
      posts: representative.posts.map((post) =>
        omit(post, [
          'source',
          'about',
          'textPt',
          'theme',
          'opening',
          'language',
          'isThread',
          'video',
          'opened',
          'repliesRead',
          'whyItWorked',
        ]),
      ),
    })),
  }
}

describe('fillXCompetitorDefaults', () => {
  it('turns every absent field into null, an empty list or a stage not started', () => {
    const filled = fillXCompetitorDefaults(makeOldDocument())

    expect(filled.status).toBe(XCollectionStatus.COMPLETE)
    expect(filled.stages.reputation).toBe(XStageStatus.NOT_STARTED)
    expect(filled.brandReplySearch).toBeNull()
    expect(filled.events).toEqual([])
    expect(filled.posts[0]).toMatchObject({ isReply: null, replyTo: null })
    expect(filled.signals[0]).toMatchObject({ itemUrl: null })
    expect(filled.mentions[0]).toMatchObject({
      speaker: null,
      switch: null,
      brandResponse: null,
      eventId: null,
    })
    expect(filled.mentionSearches[0]).toMatchObject({
      purpose: null,
      start: null,
      end: null,
      reachedLimit: null,
      outcome: null,
    })
    expect(filled.summary[0]).toMatchObject({ useForUs: null })
    expect(filled.representatives[0]).toMatchObject({ roleType: null, reading: null })
    expect(filled.representatives[0].posts[0]).toMatchObject({
      source: null,
      about: null,
      textPt: null,
      theme: null,
      opening: null,
      language: null,
      isThread: null,
      video: null,
      opened: null,
      repliesRead: null,
      whyItWorked: null,
    })
  })

  it('completes the absent fields inside the nested objects', () => {
    const document = makeOldDocument()
    const filled = fillXCompetitorDefaults({
      ...document,
      posts: [{ ...document.posts[0], replyTo: { url: 'https://x.com/i/status/1' } }],
      mentions: [
        {
          ...document.mentions[0],
          speaker: { interest: 'ad', relation: 'unknown' },
          switch: { from: 'Acme', status: 'threatens' },
          brandResponse: { status: 'none_public' },
        },
      ],
      brandReplySearch: { query: 'from:acme', status: 'done', resultsRead: 0, valid: 0 },
    })

    expect(filled.posts[0].replyTo).toEqual({
      url: 'https://x.com/i/status/1',
      text: null,
      textPt: null,
      publishedAt: null,
    })
    expect(filled.mentions[0].speaker).toEqual({
      interest: 'ad',
      relation: 'unknown',
      evidence: null,
    })
    expect(filled.mentions[0].switch).toEqual({
      from: 'Acme',
      to: null,
      reason: null,
      status: 'threatens',
    })
    expect(filled.mentions[0].brandResponse).toEqual({
      status: 'none_public',
      by: null,
      date: null,
      url: null,
      text: null,
      textPt: null,
    })
    expect(filled.brandReplySearch).toMatchObject({
      start: null,
      end: null,
      reachedLimit: null,
      outcome: null,
    })
  })

  it('keeps a current document as it is', () => {
    const document = makeCurrentDocument()

    expect(fillXCompetitorDefaults(document)).toEqual(document)
  })
})

describe('readSavedXCompetitor', () => {
  it('reads a complete collection saved without the reputation stage as partial', () => {
    expect(readSavedXCompetitor(makeOldDocument()).status).toBe(XCollectionStatus.PARTIAL)
  })

  it('keeps the status of a collection saved with the reputation stage', () => {
    expect(readSavedXCompetitor(makeCurrentDocument()).status).toBe(XCollectionStatus.COMPLETE)
  })
})
