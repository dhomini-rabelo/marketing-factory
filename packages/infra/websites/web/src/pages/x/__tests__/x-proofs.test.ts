import { describe, expect, it } from 'vitest'

import type { XIndicators } from '@/api/models/x'
import { XPersonPostAbout, XSignalOrigin } from '@/api/models/x-competitor'
import { XEvidenceKind, XSignalDocumentSource } from '@/api/models/x-round-document'

import {
  buildXCompanyDestination,
  buildXMentionsDestination,
  buildXPeopleDestination,
  X_CATEGORY_DESTINATION,
  X_CREATORS_DESTINATION,
} from '../utils/x-destination'
import { buildXIndicatorFocusKey, buildXPostFocusKey } from '../utils/x-focus-key'
import { resolveXProof, toXEvidence, XProofKind } from '../utils/x-proofs'
import { buildCompetitor, buildIndicator, buildRound } from './x-util-fixtures'

const post = (number: number, text: string) => ({
  url: `https://x.com/someone/status/${number}`,
  text,
  publishedAt: '2026-05-10',
})

const signal = {
  id: 's1',
  quote: 'Too expensive',
  quotePt: 'Caro demais',
  language: 'en',
  topic: 'Preço',
  origin: XSignalOrigin.MENTION,
  sourceUrl: 'https://x.com/someone/status/900',
}

const round = buildRound({
  competitors: [
    buildCompetitor({
      name: 'Fathom',
      posts: [post(1, 'Company post')],
      mentions: [post(2, 'A mention')],
      representatives: [{ name: 'Ana', url: 'https://x.com/ana', posts: [post(3, 'By Ana')] }],
      signals: [signal],
    } as never),
  ],
  creators: {
    creators: [
      {
        handle: 'bia',
        name: null,
        profileUrl: 'https://x.com/bia',
        videos: [post(4, 'A video')],
      },
    ],
    signals: [],
  } as never,
  category: { requests: [post(5, 'A request')], signals: [] } as never,
})

const indicators: XIndicators = {
  roundId: round.id,
  previousRoundId: null,
  mentions: [],
  indicators: [buildIndicator({ key: 'competitor/Fathom/followers', value: 900, sample: 1 })],
  posts: [],
}

const source = { round, indicators }

describe('resolveXProof', () => {
  it.each([
    [1, 'Company post', 'Fathom', buildXCompanyDestination('Fathom', 'all-posts')],
    [2, 'A mention', 'Fathom', buildXMentionsDestination('Fathom')],
    [3, 'By Ana', 'Fathom', buildXPeopleDestination('Fathom')],
    [4, 'A video', '@bia', X_CREATORS_DESTINATION],
    [5, 'A request', 'Categoria', X_CATEGORY_DESTINATION],
  ])('shows where item %i comes from and where to open it', (number, text, owner, destination) => {
    const [evidence] = toXEvidence([`https://twitter.com/someone/status/${number}`])
    const url = post(number, text).url

    expect(resolveXProof(evidence, source)).toEqual({
      kind: XProofKind.ITEM,
      text,
      date: '2026-05-10',
      owner,
      url,
      destination,
      focusKey: buildXPostFocusKey(url),
    })
  })

  it('gives no destination to a post of a person about another subject', () => {
    const offTopic = buildRound({
      competitors: [
        buildCompetitor({
          name: 'Fathom',
          representatives: [
            {
              name: 'Ana',
              url: null,
              posts: [{ ...post(6, 'My weekend'), about: XPersonPostAbout.OTHER }],
            },
          ],
        } as never),
      ],
    })
    const [evidence] = toXEvidence([post(6, '').url])

    expect(resolveXProof(evidence, { round: offTopic, indicators: undefined })).toMatchObject({
      text: 'My weekend',
      destination: null,
    })
  })

  it('shows the quote and the translation of a signal', () => {
    const proof = resolveXProof(
      {
        kind: XEvidenceKind.SIGNAL,
        source: XSignalDocumentSource.COMPETITOR,
        competitor: 'Fathom',
        id: 's1',
      },
      source,
    )

    expect(proof).toMatchObject({
      kind: XProofKind.SIGNAL,
      quote: 'Too expensive',
      quotePt: 'Caro demais',
      topic: 'Preço',
      target: null,
    })
  })

  it.each([
    [XSignalOrigin.REPLY, 1, buildXCompanyDestination('Fathom', 'all-posts')],
    [XSignalOrigin.MENTION, 2, buildXMentionsDestination('Fathom')],
    [XSignalOrigin.REPLY, 3, buildXPeopleDestination('Fathom')],
  ])('takes a %s signal to the post it comes from (%i)', (origin, number, destination) => {
    const sourceUrl = post(number, '').url
    const withSource = buildRound({
      competitors: round.competitors.map((competitor) => ({
        ...competitor,
        signals: [{ ...signal, origin, sourceUrl }],
      })) as never,
    })
    const proof = resolveXProof(
      {
        kind: XEvidenceKind.SIGNAL,
        source: XSignalDocumentSource.COMPETITOR,
        competitor: 'Fathom',
        id: 's1',
      },
      { round: withSource, indicators },
    )

    expect(proof).toMatchObject({
      target: { destination, focusKey: buildXPostFocusKey(sourceUrl) },
    })
  })

  it('gives no destination to an indicator that no block shows', () => {
    const key = 'all/signals/kind/complaint/count'
    const proof = resolveXProof(
      { kind: XEvidenceKind.INDICATOR, key },
      { round, indicators: { ...indicators, indicators: [buildIndicator({ key, value: 2 })] } },
    )

    expect(proof).toMatchObject({ kind: XProofKind.INDICATOR, valueText: '2', destination: null })
  })

  it('takes a creators topic count to the creators chapter', () => {
    const key = 'creators/signals/topic/pre%C3%A7o/count'
    const proof = resolveXProof(
      { kind: XEvidenceKind.INDICATOR, key },
      { round, indicators: { ...indicators, indicators: [buildIndicator({ key, value: 2 })] } },
    )

    expect(proof).toMatchObject({ destination: X_CREATORS_DESTINATION, valueText: '2' })
  })

  it('shows the name, value and sample of an indicator and the block that has it', () => {
    const key = 'competitor/Fathom/followers'

    expect(resolveXProof({ kind: XEvidenceKind.INDICATOR, key }, source)).toEqual({
      kind: XProofKind.INDICATOR,
      name: 'Seguidores · Fathom',
      valueText: '900',
      sample: 1,
      destination: buildXCompanyDestination('Fathom'),
      focusKey: buildXIndicatorFocusKey(key),
    })
  })

  it('says the indicator number could not be loaded when the indicators failed', () => {
    const proof = resolveXProof(
      { kind: XEvidenceKind.INDICATOR, key: 'competitor/Fathom/followers' },
      { round, indicators: undefined },
    )

    expect(proof).toMatchObject({ valueText: 'não foi possível carregar' })
  })

  it('shows the profile link with the name of the person', () => {
    const [evidence] = toXEvidence(['https://twitter.com/Ana/'])

    expect(resolveXProof(evidence, source)).toMatchObject({
      kind: XProofKind.PROFILE,
      name: 'Ana',
    })
  })

  it.each([
    ['post', toXEvidence(['https://x.com/someone/status/999'])[0]],
    [
      'signal',
      {
        kind: XEvidenceKind.SIGNAL as const,
        source: XSignalDocumentSource.CATEGORY,
        competitor: null,
        id: 's1',
      },
    ],
    ['indicator', { kind: XEvidenceKind.INDICATOR as const, key: 'all/gone' }],
  ])('marks a %s proof that is no longer saved as missing', (_kind, evidence) => {
    expect(resolveXProof(evidence, source)).toEqual({ kind: XProofKind.MISSING })
  })
})

describe('resolveXProof with a post stored in two documents', () => {
  const sharedRound = buildRound({
    competitors: [
      buildCompetitor({
        name: 'Fathom',
        mentions: [post(7, 'Compares both'), post(8, 'Company of tl;dv'), post(9, 'By a creator')],
      } as never),
      buildCompetitor({
        name: 'tl;dv',
        posts: [post(8, 'Company of tl;dv')],
        mentions: [post(7, 'Compares both')],
        representatives: [{ name: 'Ana', url: null, posts: [post(9, 'By a creator')] }],
      } as never),
    ],
    creators: {
      creators: [
        { handle: 'bia', name: null, profileUrl: null, videos: [post(9, 'By a creator')] },
      ],
      signals: [],
    } as never,
  })
  const sharedSource = { round: sharedRound, indicators: undefined }
  const resolve = (
    kind: XEvidenceKind.POST | XEvidenceKind.VIDEO | XEvidenceKind.MENTION,
    number: number,
    competitor?: string,
  ) =>
    resolveXProof(
      { kind, url: post(number, '').url },
      { ...sharedSource, competitor },
    ) as { owner: string }

  it('opens the document of the competitor that cites it', () => {
    expect(resolve(XEvidenceKind.POST, 7, 'tl;dv').owner).toBe('tl;dv')
    expect(resolve(XEvidenceKind.POST, 7, 'Fathom').owner).toBe('Fathom')
  })

  it('opens the document that matches the kind of the evidence', () => {
    expect(resolve(XEvidenceKind.POST, 8).owner).toBe('tl;dv')
    expect(resolve(XEvidenceKind.MENTION, 8).owner).toBe('Fathom')
    expect(resolve(XEvidenceKind.VIDEO, 9).owner).toBe('@bia')
  })

  it('prefers the company of the competitor over the kind', () => {
    expect(resolve(XEvidenceKind.POST, 8, 'Fathom').owner).toBe('Fathom')
  })
})
