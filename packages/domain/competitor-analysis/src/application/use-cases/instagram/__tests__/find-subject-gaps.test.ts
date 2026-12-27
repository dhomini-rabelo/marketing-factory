import {
  makeInstagramComment,
  makeInstagramCommentReading,
} from '@domain/competitor-analysis/application/__tests__/factories/instagram-comment-reading'
import { makeInstagramComparablePost } from '@domain/competitor-analysis/application/__tests__/factories/instagram-comparable-post'
import {
  makeInstagramExternalFact,
  makeInstagramExternalPage,
} from '@domain/competitor-analysis/application/__tests__/factories/instagram-external-page'
import { findSubjectGaps } from '@domain/competitor-analysis/application/use-cases/instagram/get-instagram-comparisons/find-subject-gaps'
import { InstagramCommentKind } from '@domain/competitor-analysis/enterprise/entities/instagram-comment-reading'
import type { InstagramExternalFact } from '@domain/competitor-analysis/enterprise/entities/instagram-external-page'
import { describe, expect, it } from 'vitest'

const subject = 'avisar que a reunião está sendo gravada'

function makeLibrary({
  size = 20,
  classified = size,
  offer = 0,
  name = subject,
}: { size?: number; classified?: number; offer?: number; name?: string } = {}) {
  return Array.from({ length: size }, (_, index) =>
    makeInstagramComparablePost({
      post: { code: `post-${index}`, account: `account-${index}` },
      reading: {
        narrowSubjects: index < offer ? [name] : index < classified ? [] : null,
      },
    }),
  )
}

function makePage(url: string, facts: Partial<InstagramExternalFact>[]) {
  return makeInstagramExternalPage({
    url,
    facts: facts.map((fact) => makeInstagramExternalFact({ subject, ...fact })),
  })
}

function makeDemand(mentions: number[], name = subject) {
  return mentions.map((subjectMentions, index) =>
    makePage(`https://example.com/${index}`, [{ subject: name, subjectMentions }]),
  )
}

function find({
  posts = makeLibrary(),
  readings = [],
  pages = makeDemand([3, 2]),
}: Partial<Parameters<typeof findSubjectGaps>[0]> = {}) {
  return findSubjectGaps({ posts, readings, pages })
}

describe('findSubjectGaps', () => {
  it('finds a gap with 5 mentions in 2 sources and offer of exactly 5% of the library', () => {
    const { gaps, closest, libraryPosts, classifiedPosts } = find({
      posts: makeLibrary({ offer: 1 }),
    })

    expect(gaps).toEqual([
      {
        subject,
        mentions: 5,
        sources: [
          { kind: 'page', reference: 'https://example.com/0', mentions: 3 },
          { kind: 'page', reference: 'https://example.com/1', mentions: 2 },
        ],
        offer: ['post-0'],
        handledBy: ['account-0'],
        typicalTimesNormal: null,
        missing: [],
      },
    ])
    expect(closest).toEqual([])
    expect({ libraryPosts, classifiedPosts }).toEqual({ libraryPosts: 20, classifiedPosts: 20 })
  })

  it.each([
    ['4 mentions', { pages: makeDemand([2, 2]) }, 'mentions'],
    ['a single source', { pages: makeDemand([5]) }, 'sources'],
    ['offer above 5%', { posts: makeLibrary({ offer: 2 }) }, 'offer-too-large'],
    ['19 classified posts', { posts: makeLibrary({ size: 19 }) }, 'offer-not-measured'],
  ])('lists what is missing with %s', (_, input, missing) => {
    const { gaps, closest } = find(input)

    expect(gaps).toEqual([])
    expect(closest).toEqual([expect.objectContaining({ subject, missing: [missing] })])
  })

  it.each([
    [20, ['offer-not-measured']],
    [61, ['offer-not-measured']],
    [62, []],
  ])(
    'counts the posts without subjects as possible offer with %i of 64 classified',
    (classified, missing) => {
      const { gaps, closest } = find({ posts: makeLibrary({ size: 64, classified, offer: 1 }) })
      expect([...gaps, ...closest].map((gap) => gap.missing)).toEqual([missing])
    },
  )

  it('calls the offer too large even with posts still without subjects', () => {
    const { closest } = find({ posts: makeLibrary({ size: 64, classified: 30, offer: 4 }) })

    expect(closest[0]?.missing).toEqual(['offer-too-large'])
  })

  it('counts one mention for a fact without a number and ignores what a brand says of itself', () => {
    const { closest } = find({
      pages: [
        makePage('https://example.com/a', [{ subjectMentions: null }]),
        makePage('https://example.com/b', [{ isSelfDeclared: null }]),
        makePage('https://example.com/c', [{ isSelfDeclared: true, subjectMentions: 9 }]),
      ],
    })

    expect(closest[0]).toEqual(expect.objectContaining({ mentions: 2, missing: ['mentions'] }))
    expect(closest[0]?.sources.map((source) => source.reference)).toEqual([
      'https://example.com/a',
      'https://example.com/b',
    ])
  })

  it('counts questions, usages and objections of the comments, and no praise, joke or spam', () => {
    const comments = Object.values(InstagramCommentKind).map((kind, number) =>
      makeInstagramComment({ number, kind, subject: ` ${subject.toUpperCase()} ` }),
    )
    const { closest } = find({
      pages: [],
      readings: [makeInstagramCommentReading({ code: 'read', comments })],
    })

    expect(closest).toEqual([
      expect.objectContaining({
        subject,
        mentions: 3,
        sources: [{ kind: 'post', reference: 'read', mentions: 3 }],
      }),
    ])
  })

  it.each([
    'recording-privacy',
    'recording privacy',
    'privacidade ao gravar',
    'meet, zoom e teams',
  ])('never takes the whole topic "%s" as a gap', (name) => {
    const { gaps, closest, names } = find({ pages: makeDemand([3, 2], name) })

    expect(gaps).toEqual([])
    expect(closest).toEqual([])
    expect(names).toEqual([name])
  })

  it('orders the closest subjects by what is missing, mentions, sources and name, up to 5', () => {
    const demand: [string, number[]][] = [
      ['f', [1]],
      ['e', [2]],
      ['d', [1, 1]],
      ['c', [2]],
      ['b', [4]],
      ['a', [5]],
    ]
    const { closest } = find({
      pages: demand.flatMap(([name, mentions]) =>
        mentions.map((subjectMentions, index) =>
          makePage(`https://example.com/${name}-${index}`, [{ subject: name, subjectMentions }]),
        ),
      ),
    })

    expect(closest.map((gap) => gap.subject)).toEqual(['a', 'd', 'b', 'c', 'e'])
  })

  it('leaves out of the closest subjects the ones nobody looks for', () => {
    const { closest, names } = find({
      posts: makeLibrary({ offer: 1, name: 'só ofertado' }),
      pages: [],
    })

    expect(closest).toEqual([])
    expect(names).toEqual(['só ofertado'])
  })

  it('lists every subject in use once, in alphabetical order', () => {
    const { names } = find({
      posts: makeLibrary({ offer: 2, name: 'b' }),
      pages: makeDemand([1, 1], 'c'),
      readings: [
        makeInstagramCommentReading({
          comments: [
            makeInstagramComment({ kind: InstagramCommentKind.PRAISE, subject: 'A' }),
            makeInstagramComment({ number: 2, subject: null }),
          ],
        }),
        makeInstagramCommentReading({ comments: null }),
      ],
    })

    expect(names).toEqual(['a', 'b', 'c'])
  })

  it('gives the typical result of the offer with 5 comparable brand videos', () => {
    const brand = { competitorId: 'fathom', name: 'Fathom' }
    const offer = [0.5, 1, 1.5, 2, 3].map((timesNormal) =>
      makeInstagramComparablePost({
        brand,
        timesNormal,
        isInLibrary: true,
        reading: { narrowSubjects: [subject] },
      }),
    )
    const { gaps } = find({ posts: [...offer, ...makeLibrary({ size: 100 })] })

    expect(gaps[0]?.typicalTimesNormal).toBe(1.5)
  })
})
