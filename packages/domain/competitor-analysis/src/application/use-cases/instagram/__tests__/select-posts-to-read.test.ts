import { describe, expect, it } from 'vitest'
import { createID } from '@domain/base'
import { makeInstagramHashtag } from '@domain/competitor-analysis/application/__tests__/factories/instagram-hashtag'
import { makeInstagramLink } from '@domain/competitor-analysis/application/__tests__/factories/instagram-link'
import { makeInstagramProfile } from '@domain/competitor-analysis/application/__tests__/factories/instagram-profile'
import { makePostCode } from '@domain/competitor-analysis/application/__tests__/utils/make-post-code'
import { selectPostsToRead } from '@domain/competitor-analysis/application/use-cases/instagram/list-instagram-links/select-posts-to-read'
import {
  InstagramFormat,
  InstagramLink,
  InstagramLinkOrigin,
  InstagramSelectionReason,
} from '@domain/competitor-analysis/enterprise/entities/instagram-link'
import { InstagramTopic } from '@domain/competitor-analysis/enterprise/entities/instagram-topic'

const COLLECTION_START = new Date('2026-12-26')
const RECENT = '2026-11-20T12:00:00Z'
const EIGHT_MONTHS_AGO = '2026-04-20T12:00:00Z'
const OVER_A_YEAR_AGO = '2025-11-20T12:00:00Z'

let sequence = 0

function grid(
  origin: InstagramLinkOrigin,
  source: string,
  entries: Partial<InstagramLink>[],
  publishedAt = RECENT,
): InstagramLink[] {
  return entries.map((entry, index) =>
    makeInstagramLink({
      origin,
      source,
      position: index + 1,
      code: makePostCode(publishedAt, ++sequence),
      ...entry,
    }),
  )
}

function select(links: InstagramLink[], competitorHandles: string[] = []) {
  return selectPostsToRead({
    links,
    profiles: competitorHandles.map((handle) =>
      makeInstagramProfile({ handle, competitorId: createID() }),
    ),
    hashtags: [makeInstagramHashtag({ tag: 'ainotes', topic: InstagramTopic.AI_MEETING_NOTES })],
    collectionStartedAt: COLLECTION_START,
  })
}

const codesOf = (posts: { code: string }[]) => posts.map((post) => post.code)

const empty = (length: number): Partial<InstagramLink>[] => Array.from({ length }, () => ({}))

describe('selectPostsToRead', () => {
  it('takes the first five videos of the last twelve months of each hashtag grid', () => {
    const links = grid(InstagramLinkOrigin.HASHTAG, 'ainotes', [
      { format: InstagramFormat.PHOTO },
      { code: makePostCode(OVER_A_YEAR_AGO) },
      ...empty(6),
    ])

    const selected = select([...links].reverse())

    expect(codesOf(selected)).toEqual(codesOf(links.slice(2, 7)))
    expect(selected[0].reasons).toEqual([
      {
        topic: InstagramTopic.AI_MEETING_NOTES,
        origin: InstagramLinkOrigin.HASHTAG,
        source: 'ainotes',
        reason: InstagramSelectionReason.FIRST_VIDEOS_OF_HASHTAG,
      },
    ])
  })

  it('takes the three most viewed videos of a creator, breaking ties by position', () => {
    const links = grid(InstagramLinkOrigin.VIDEO_TAB, 'creator', [
      { videoTabViews: 100 },
      { videoTabViews: 500 },
      { videoTabViews: null },
      { videoTabViews: 900, code: makePostCode(OVER_A_YEAR_AGO) },
      { videoTabViews: 900, format: InstagramFormat.CAROUSEL },
      { videoTabViews: 300 },
      { videoTabViews: 300 },
    ])

    const selected = select(links)

    expect(codesOf(selected)).toEqual(codesOf([links[1], links[5], links[6]]))
    expect(selected[0].reasons[0]).toMatchObject({
      topic: null,
      reason: InstagramSelectionReason.MOST_VIEWED_OF_CREATOR,
    })
  })

  it('takes five videos from each hashtag and three from each creator', () => {
    const tab = (source: string) =>
      grid(
        InstagramLinkOrigin.VIDEO_TAB,
        source,
        [400, 300, 200, 100].map((videoTabViews) => ({ videoTabViews })),
      )
    const first = grid(InstagramLinkOrigin.HASHTAG, 'ainotes', empty(6))
    const second = grid(InstagramLinkOrigin.HASHTAG, 'atadereuniao', empty(6))
    const alpha = tab('alpha')
    const beta = tab('beta')

    const selected = select([...first, ...second, ...alpha, ...beta])

    expect(codesOf(selected).sort()).toEqual(
      codesOf([
        ...first.slice(0, 5),
        ...second.slice(0, 5),
        ...alpha.slice(0, 3),
        ...beta.slice(0, 3),
      ]).sort(),
    )
  })

  it('takes the twelve latest posts of a competitor', () => {
    const old = grid(InstagramLinkOrigin.VIDEO_TAB, 'brand', empty(1), EIGHT_MONTHS_AGO)
    const recent = grid(InstagramLinkOrigin.VIDEO_TAB, 'brand', [
      { format: InstagramFormat.PHOTO },
      ...empty(12),
    ]).map((link, index) => ({
      ...link,
      position: index + 2,
      code: makePostCode(`2026-11-${String(index + 1).padStart(2, '0')}T12:00:00Z`),
    }))

    const selected = select([...old, ...recent], ['brand'])

    expect(codesOf(selected)).toEqual(codesOf(recent.slice(1).reverse()))
    expect(selected[0].reasons[0].reason).toBe(InstagramSelectionReason.RECENT_OF_COMPETITOR)
  })

  it('cuts the competitor tab at six months and keeps photos and carousels', () => {
    const links = grid(InstagramLinkOrigin.VIDEO_TAB, 'brand', [
      { format: InstagramFormat.PHOTO },
      { format: InstagramFormat.CAROUSEL },
      { code: makePostCode(EIGHT_MONTHS_AGO, 999) },
    ])

    const selected = select(links, ['brand'])

    expect(codesOf(selected).sort()).toEqual(codesOf(links.slice(0, 2)).sort())
  })

  it('rotates the tagged videos between the accounts up to forty eight', () => {
    const first = grid(InstagramLinkOrigin.TAGGED, 'alpha', [
      { code: makePostCode(OVER_A_YEAR_AGO) },
      { format: InstagramFormat.PHOTO },
      ...empty(40),
    ])
    const second = grid(InstagramLinkOrigin.TAGGED, 'beta', empty(3))
    const third = grid(InstagramLinkOrigin.TAGGED, 'gamma', empty(40))

    const selected = select([...third, ...second, ...first])
    const codes = codesOf(selected)

    expect(codes).toHaveLength(48)
    expect(codes.slice(0, 6)).toEqual(
      codesOf([first[2], second[0], third[0], first[3], second[1], third[1]]),
    )
    expect(codes).toContain(second[2].code)
    expect(codes).not.toContain(first[0].code)
    expect(codes).not.toContain(first[1].code)
  })

  it('lists a repeated code once with every reason and gives the turn to another video', () => {
    const [shared] = grid(InstagramLinkOrigin.HASHTAG, 'ainotes', empty(1))
    const alpha = grid(InstagramLinkOrigin.TAGGED, 'alpha', [{ code: shared.code }])
    const beta = grid(InstagramLinkOrigin.TAGGED, 'beta', [{ code: shared.code }, {}])

    const selected = select([shared, ...alpha, ...beta])

    expect(codesOf(selected)).toEqual([shared.code, beta[1].code])
    expect(selected[0].reasons.map((reason) => [reason.origin, reason.source])).toEqual([
      [InstagramLinkOrigin.HASHTAG, 'ainotes'],
      [InstagramLinkOrigin.TAGGED, 'alpha'],
      [InstagramLinkOrigin.TAGGED, 'beta'],
    ])
  })
})
