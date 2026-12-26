import { describe, expect, it } from 'vitest'

import { TiktokMarket, TiktokStatementKind, type TiktokTheme } from '@/api/models/tiktok-round-data'
import {
  makeTiktokAd,
  makeTiktokAnnotationEvidence,
  makeTiktokContentSheet,
  makeTiktokRoundData,
} from '@/pages/channel/tiktok/__tests__/tiktok-round-factory'
import { listAdItems } from '@/pages/channel/tiktok/utils/annotated-items'
import { crossSearchedThemes } from '@/pages/channel/tiktok/utils/searched-themes'
import { tallySheets } from '@/pages/channel/tiktok/utils/tally-sheets'

function makeTheme(term: string, contentTheme: string | null): TiktokTheme {
  return {
    term,
    popularity: 'alta',
    lowSupply: false,
    contentTheme,
    evidence: makeTiktokAnnotationEvidence(),
  }
}

function makeThemeTally() {
  const base = makeTiktokRoundData()
  const sheet = makeTiktokContentSheet({ theme: { kind: TiktokStatementKind.HYPOTHESIS, text: 'agenda' } })
  const data = makeTiktokRoundData({ content: { ...base.content, ads: [makeTiktokAd({ sheet })] } })

  return tallySheets(listAdItems(data, TiktokMarket.BRAZIL), 'theme')
}

describe('searched themes against the content seen', () => {
  it('links a searched term to the row of its content theme, in the order searched', () => {
    const searched = [makeTheme('how to run a meeting', null), makeTheme('meeting agenda', 'agenda')]

    const crossed = crossSearchedThemes(searched, makeThemeTally())

    expect(crossed.map((entry) => entry.theme.term)).toEqual(['how to run a meeting', 'meeting agenda'])
    expect(crossed[0].match).toBeNull()
    expect(crossed[1].match).toMatchObject({ label: 'agenda', count: 1 })
  })

  it('finds no content for a theme that no sheet carries', () => {
    const [entry] = crossSearchedThemes([makeTheme('minutes', 'minutes')], makeThemeTally())

    expect(entry.match).toBeNull()
  })
})
