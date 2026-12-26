import { describe, expect, it } from 'vitest'
import type { TiktokWebPage } from '@/api/models/tiktok-round-data'
import { makeTiktokRoundData } from '@/pages/channel/tiktok/__tests__/tiktok-round-factory'
import { describeWebAbsence } from '@/pages/channel/tiktok/utils/describe-web-absence'

function makeRound(pages: TiktokWebPage[]) {
  return { data: makeTiktokRoundData({ web: { pages, searches: [], notSearched: [] } }) }
}

describe('web absence text', () => {
  it('says nothing was collected when no page was opened', () => {
    const round = makeRound([{ url: 'https://a.test', competitor: null, opened: false }])

    expect(describeWebAbsence(makeRound([]))).toBe('não coletado: nenhuma página aberta')
    expect(describeWebAbsence(round)).toBe('não coletado: nenhuma página aberta')
  })

  it('says it was not found when some page of the round was opened', () => {
    const round = makeRound([{ url: 'https://a.test', competitor: null, opened: true }])

    expect(describeWebAbsence(round)).toBe('não achado nas páginas abertas')
  })

  it('looks only at the pages of the brand when one is given', () => {
    const round = makeRound([
      { url: 'https://otter.test', competitor: 'Otter.ai', opened: true },
      { url: 'https://fathom.test', competitor: 'Fathom', opened: false },
    ])

    expect(describeWebAbsence(round, 'otter.ai')).toBe('não achado nas páginas abertas')
    expect(describeWebAbsence(round, 'Fathom')).toBe('não coletado: nenhuma página aberta')
    expect(describeWebAbsence(round, 'Fireflies')).toBe('não coletado: nenhuma página aberta')
  })
})
