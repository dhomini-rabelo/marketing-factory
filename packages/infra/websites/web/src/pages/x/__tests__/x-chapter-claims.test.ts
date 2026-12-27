import { describe, expect, it } from 'vitest'
import {
  XProfileStatus,
  XSignalOrigin,
  type XSummaryItem,
} from '@/api/models/x-competitor'
import type { XCreatorsDocument } from '@/api/models/x-round-document'
import { listXChapterClaims } from '@/pages/x/utils/x-chapter-claims'
import { buildCompetitor, buildRound } from '@/pages/x/__tests__/x-util-fixtures'

const post = (handle: string, id: number) => `https://x.com/${handle}/status/${id}`

function claim(text: string, evidenceUrls: string[]): XSummaryItem {
  return { claim: text, evidenceUrls, useForUs: null }
}

const competitor = buildCompetitor({
  profile: { status: XProfileStatus.FOUND, url: 'https://x.com/tldview' } as never,
  posts: [{ url: post('tldview', 1) }, { url: post('tldview', 2) }] as never,
  mentions: [3, 4, 5].map((id) => ({ url: post('someone', id) })) as never,
  signals: [{ origin: XSignalOrigin.MENTION, sourceUrl: post('other', 6) }] as never,
  representatives: [
    { url: 'https://x.com/ceo', posts: [{ url: post('ceo', 7) }] },
  ] as never,
  summary: [
    claim('A conta quase não publica', [post('tldview', 1), 'https://twitter.com/tldview/']),
    claim('Comparam com o Fathom', [post('someone', 3), post('someone', 4), post('tldview', 1)]),
    claim('Reclamam do suporte', [post('someone', 4), post('someone', 5)]),
    claim('Falam de privacidade', [post('other', 6)]),
  ],
})
const round = buildRound({ competitors: [competitor] })
const listClaimTexts = (...args: Parameters<typeof listXChapterClaims>) =>
  listXChapterClaims(...args).map((item) => item.claim)

describe('x chapter claims', () => {
  it('sends each summary sentence to the chapter with most of its proofs', () => {
    expect(listClaimTexts('posts', round)).toEqual(['A conta quase não publica'])
    expect(listClaimTexts('mentions', round)).toEqual([
      'Comparam com o Fathom',
      'Reclamam do suporte',
      'Falam de privacidade',
    ])
    expect(listClaimTexts('people', round)).toEqual([])
  })

  it('breaks a tie in the order mentions, people and posts', () => {
    const tied = (urls: string[]) =>
      buildRound({ competitors: [{ ...competitor, summary: [claim('Empate', urls)] }] })

    expect(listClaimTexts('mentions', tied([post('someone', 3), post('ceo', 7)]))).toEqual(['Empate'])
    expect(listClaimTexts('people', tied([post('ceo', 7), post('tldview', 2)]))).toEqual(['Empate'])
  })

  it('takes the first sentence of each company for the overview and all of them for a company', () => {
    const second = { ...competitor, name: 'Fathom', summary: [claim('Cresce', []), claim('Outra', [])] }
    const both = buildRound({ competitors: [competitor, second] })

    expect(listClaimTexts('overview', both)).toEqual(['A conta quase não publica', 'Cresce'])
    expect(listClaimTexts('companies', both, 'Fathom')).toEqual(['Cresce', 'Outra'])
    expect(listXChapterClaims('overview', both)[1].company).toBe('Fathom')
  })

  it('takes the creators sentences from the creators document', () => {
    const creators = { summary: [claim('Só dois fazem vídeo', [])] } as unknown as XCreatorsDocument

    expect(listClaimTexts('creators', buildRound({ creators }))).toEqual(['Só dois fazem vídeo'])
    expect(listClaimTexts('category', buildRound({ competitors: [competitor] }))).toEqual([])
  })
})
