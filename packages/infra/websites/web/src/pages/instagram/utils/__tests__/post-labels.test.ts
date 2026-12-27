import { describe, expect, it } from 'vitest'
import {
  InstagramFormat,
  InstagramTimesNormalReason,
  InstagramViewsPerFollowerReason,
} from '@/api/models/instagram'
import {
  describeHeadline,
  describeHypothesis,
  describeMeasuredNumber,
  describeMissing,
  describeMissingTimesNormal,
  describeTimesNormal,
  describeTimesNormalWithReason,
  describeViewsPerFollowerWithReason,
  hasDivergentViews,
  isNotWatched,
} from '../post-labels'
import { describeVideoTabReason } from '../reason-labels'
import { buildInstagramPost } from './instagram-factory'

const divergent = buildInstagramPost({
  timesNormal: null,
  timesNormalReason: InstagramTimesNormalReason.VIEWS_DIVERGE,
})
const fewVideos = buildInstagramPost({
  timesNormal: null,
  timesNormalReason: InstagramTimesNormalReason.FEWER_THAN_FIVE_OTHER_VIDEOS,
})

describe('instagram empty values and reasons', () => {
  it('says why a value is empty', () => {
    expect(describeMissing('a página pública não trouxe')).toBe(
      'não medido: a página pública não trouxe',
    )
    expect(describeMissing(undefined)).toBe('não medido')
    expect(describeMeasuredNumber({ value: null, readAt: null, reason: 'oculto' })).toBe(
      'não medido: oculto',
    )
    expect(describeMeasuredNumber({ value: 0, readAt: null, reason: null })).toBe('0')
  })

  it('translates reason codes and keeps free text', () => {
    expect(describeVideoTabReason('video-tab-not-read')).toBe(
      'a aba de vídeos da conta não foi lida',
    )
    expect(describeVideoTabReason('a aba não carregou')).toBe('a aba não carregou')
    expect(
      describeViewsPerFollowerWithReason(
        buildInstagramPost({
          viewsPerFollower: null,
          viewsPerFollowerReason: InstagramViewsPerFollowerReason.FOLLOWERS_NOT_MEASURED,
        }),
      ),
    ).toBe('não medido: seguidores não medidos')
    expect(describeTimesNormalWithReason(fewVideos)).toBe(
      'não medido: menos de 5 outros vídeos da conta para comparar',
    )
  })

  it('takes the divergence from the reason sent by the API', () => {
    expect(hasDivergentViews(divergent)).toBe(true)
    expect(hasDivergentViews(fewVideos)).toBe(false)
    expect(describeTimesNormal(divergent)).toBe('não comparado: os dois números não batem')
    expect(describeTimesNormalWithReason(divergent)).toBe(
      'não comparado: os dois números não batem',
    )
  })

  it('sums up why posts have no times the normal', () => {
    const normalIsZero = buildInstagramPost({
      timesNormal: null,
      timesNormalReason: InstagramTimesNormalReason.NORMAL_IS_ZERO,
    })

    expect(describeMissingTimesNormal([fewVideos, fewVideos, buildInstagramPost()])).toBe(
      'Vezes o normal não medido em 2 de 3 posts: menos de 5 outros vídeos da conta para comparar.',
    )
    expect(describeMissingTimesNormal([normalIsZero, fewVideos])).toMatch(
      /^Vezes o normal não medido em 2 de 2 posts: em 1, .+; em 1, menos de 5 outros vídeos da conta para comparar\.$/,
    )
    expect(describeMissingTimesNormal([buildInstagramPost()])).toBeNull()
  })

  it('leaves divergent posts out of the not measured count, keeping them in the total', () => {
    expect(describeMissingTimesNormal([divergent, fewVideos, buildInstagramPost()])).toBe(
      'Vezes o normal não medido em 1 de 3 posts: menos de 5 outros vídeos da conta para comparar.',
    )
    expect(describeMissingTimesNormal([divergent, buildInstagramPost()])).toBeNull()
  })
})

describe('instagram post texts', () => {
  const reading = buildInstagramPost().claudeReading

  it('uses the first sentence, then the opening, then the caption', () => {
    const post = buildInstagramPost()
    const withoutSentence = { ...post.facts, firstSentence: null, caption: 'Legenda @(conta)' }

    expect(describeHeadline(post)).toMatchObject({ source: 'primeira frase da legenda' })
    expect(describeHeadline({ ...post, facts: withoutSentence })).toMatchObject({
      source: 'como começa, descrito pelo Claude',
    })
    expect(
      describeHeadline({
        ...post,
        facts: withoutSentence,
        claudeReading: { ...reading, opening: null },
      }),
    ).toEqual({ text: 'Legenda [conta citada]', source: 'começo da legenda', isQuote: true })
  })

  it('removes post codes from the hypothesis', () => {
    const post = buildInstagramPost({
      claudeReading: { ...reading, whyItWorked: 'Hipótese: repete Ab_1 (Cd-2) com humor' },
    })

    expect(describeHypothesis(post, ['Ab_1', 'Cd-2'])).toBe('Repete outro post com humor')
    expect(describeHypothesis(buildInstagramPost(), [])).toBeNull()
  })

  it.each([null, ''])('only calls a video not watched when its opening is %j', (opening) => {
    const claudeReading = { ...reading, opening }

    expect(isNotWatched(buildInstagramPost({ claudeReading }))).toBe(true)
    expect(isNotWatched(buildInstagramPost({ claudeReading, format: InstagramFormat.PHOTO }))).toBe(
      false,
    )
    expect(isNotWatched(buildInstagramPost())).toBe(false)
  })
})
