import { describe, expect, it } from 'vitest'
import type { Competitor } from '@/api/models/competitor'
import { CompetitorRole } from '@/api/models/competitor'
import {
  InstagramAccountType,
  InstagramLanguage,
  InstagramLinkOrigin,
} from '@/api/models/instagram'
import {
  countCreatorsByLanguage,
  countLibrary,
  countMeasuredCompetitors,
  countOutOfLibrary,
  describeOutReasons,
  listReadCreatorTabs,
} from '../library-counts'
import {
  buildInstagramLibrary,
  buildInstagramLink,
  buildInstagramPost,
  buildInstagramProfile,
  buildInstagramTopicSummary,
} from './instagram-factory'

const buildCompetitor = (id: string, incorrect = false): Competitor => ({
  id,
  name: id,
  role: CompetitorRole.MAIN,
  marketFocus: '',
  services: '',
  features: '',
  audience: '',
  rationale: '',
  url: null,
  incorrect,
  qualifiedAt: '2026-12-01',
})

describe('instagram library header counts', () => {
  it('counts posts, watched videos, topics, languages and the latest reading', () => {
    const library = buildInstagramLibrary({
      posts: [
        buildInstagramPost({ code: 'a' }),
        buildInstagramPost({
          code: 'b',
          language: InstagramLanguage.ENGLISH,
          readAt: '2026-12-25T10:00:00.000Z',
        }),
        buildInstagramPost({
          code: 'c',
          language: InstagramLanguage.OTHER,
          claudeReading: { ...buildInstagramPost().claudeReading, opening: '' },
        }),
      ],
      topics: [buildInstagramTopicSummary({ posts: 3 }), buildInstagramTopicSummary({ posts: 0 })],
    })

    expect(countLibrary(library)).toEqual({
      posts: 3,
      watchedVideos: 2,
      themesWithPosts: 1,
      themes: 2,
      portuguese: 1,
      english: 1,
      latestReadAt: '2026-12-25T10:00:00.000Z',
    })
  })

  it('splits posts left out into watched and caption only', () => {
    const counts = countOutOfLibrary([
      buildInstagramTopicSummary({ discarded: 3, discardedAfterWatching: 1 }),
      buildInstagramTopicSummary({ discarded: 2, discardedAfterWatching: 0 }),
    ])

    expect(counts).toEqual({ total: 5, watchedOffTopic: 1, captionOffTopic: 4 })
    expect(describeOutReasons(counts)).toBe(
      'fora do tema pela legenda (4) · visto e fora do tema (1)',
    )
    expect(describeOutReasons(countOutOfLibrary([]))).toBeNull()
  })

  it('counts competitors only through a confirmed account with measured views', () => {
    const competitors = [
      buildCompetitor('one'),
      buildCompetitor('two'),
      buildCompetitor('wrong', true),
    ]
    const posts = [buildInstagramPost({ account: 'um' })]
    const profiles = [buildInstagramProfile({ handle: 'um', competitorId: 'one' })]

    expect(countMeasuredCompetitors({ competitors, profiles, posts })).toEqual({
      measured: 1,
      total: 2,
    })
    const unmeasuredPosts = [
      buildInstagramPost({
        account: 'um',
        publicPageViews: { value: null, readAt: null, reason: null },
      }),
    ]
    expect(
      countMeasuredCompetitors({ competitors, profiles, posts: unmeasuredPosts }),
    ).toEqual({ measured: 0, total: 2 })
    expect(
      countMeasuredCompetitors({ competitors, profiles: [buildInstagramProfile()], posts }),
    ).toBeNull()
  })

  it('counts each creator account once by language', () => {
    const creator = { accountType: InstagramAccountType.CREATOR, account: 'ana' }

    expect(
      countCreatorsByLanguage([
        buildInstagramPost({ code: 'a', ...creator, language: null }),
        buildInstagramPost({ code: 'b', ...creator }),
      ]),
    ).toEqual({ portuguese: 1, english: 0, other: 0, unmeasured: 0 })
    expect(countCreatorsByLanguage([buildInstagramPost()])).toBeNull()
  })

  it('lists creator video tabs without competitor accounts', () => {
    const links = [
      buildInstagramLink({ source: 'ana' }),
      buildInstagramLink({ source: 'ana', code: 'other' }),
      buildInstagramLink({ source: 'marca' }),
      buildInstagramLink({ source: 'tag', origin: InstagramLinkOrigin.HASHTAG }),
    ]
    const profiles = [buildInstagramProfile({ handle: 'marca', competitorId: 'one' })]

    expect(listReadCreatorTabs({ links, profiles })).toEqual(['ana'])
  })
})
