import { screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { TiktokMarket, TiktokStatementKind, type TiktokContentStudy } from '@/api/models/tiktok-round-data'
import {
  makeTiktokAd,
  makeTiktokAnnotationEvidence,
  makeTiktokContentSheet,
  makeTiktokRoundData,
} from '@/pages/channel/tiktok/__tests__/tiktok-round-factory'
import { renderTiktokRound } from '@/pages/channel/tiktok/__tests__/render-tiktok-round'
import { ContentThemesParts } from '@/pages/channel/tiktok/components/chapters/content/content-themes-parts'

function makeData(content: Partial<TiktokContentStudy> = {}) {
  return { content: { ...makeTiktokRoundData().content, ...content } }
}

function getPart(name: string) {
  return screen.getByRole('heading', { level: 3, name }).closest('div[id]') as HTMLElement
}

describe('TikTok content chapter, short reading', () => {
  it('says for each market what the round suggests and what it cannot conclude', () => {
    renderTiktokRound(<ContentThemesParts />, { data: makeData() })

    const brazil = within(screen.getByRole('region', { name: 'Leitura do mercado: Brasil' }))
    expect(brazil.getByText('leitura do Claude')).toBeInTheDocument()
    expect(brazil.getByText('suggests in Brazil')).toBeInTheDocument()
    expect(brazil.getByText('cannot conclude in Brazil')).toBeInTheDocument()
    expect(screen.getByRole('region', { name: 'Leitura do mercado: Exterior' })).toHaveTextContent('suggests abroad')
    expect(getPart('Leitura curta').id).toBe('leitura')
    expect(getPart('Leitura curta')).not.toHaveTextContent('inventados')
  })

  it('marks the reading as example when it was written over invented items', () => {
    renderTiktokRound(<ContentThemesParts />, {
      data: makeData({ ads: [makeTiktokAd({ evidence: makeTiktokAnnotationEvidence({ example: true }) })] }),
    })

    expect(getPart('Leitura curta')).toHaveTextContent('leitura escrita sobre anúncios e vídeos inventados')
  })
})

function makeThemedAd(theme: string, opening: string, market = TiktokMarket.BRAZIL) {
  const sheet = makeTiktokContentSheet({ theme: { kind: TiktokStatementKind.HYPOTHESIS, text: theme } })

  return makeTiktokAd({ market, opening, sheet })
}

function makeSearchedTheme(term: string, contentTheme: string | null, lowSupply = false) {
  return { term, contentTheme, lowSupply, popularity: 'alta', evidence: makeTiktokAnnotationEvidence() }
}

const themedContent = {
  ads: [
    makeThemedAd('atas', 'primeira abertura'),
    makeThemedAd('atas', 'segunda abertura'),
    makeThemedAd('prazos', 'abertura de prazo'),
    makeThemedAd('outro', 'abertura de fora', TiktokMarket.ABROAD),
  ],
}

function makeThemedData(content: Partial<TiktokContentStudy> = {}) {
  return {
    ...makeData({ ...themedContent, ...content }),
    creators: { ...makeTiktokRoundData().creators, fromTool: [] },
  }
}

describe('TikTok content chapter, themes and hashtags', () => {
  it('counts the annotated themes of each market apart and flags the ones seen once', () => {
    renderTiktokRound(<ContentThemesParts />, { data: makeThemedData() })

    const brazil = screen.getByRole('region', { name: 'Temas nos anúncios e vídeos anotados: Brasil' })
    const [minutes, deadlines] = within(brazil).getAllByRole('listitem')
    expect(minutes).toHaveTextContent('atas2 de 3 (2 anúncios, 0 vídeos)')
    expect(minutes).toHaveTextContent('“primeira abertura”')
    expect(minutes).not.toHaveTextContent('visto uma vez')
    expect(deadlines).toHaveTextContent('1 de 3 (1 anúncio, 0 vídeos)')
    expect(deadlines).toHaveTextContent('visto uma vez')
    expect(brazil).toHaveTextContent('amostra pequena')
    expect(brazil).not.toHaveTextContent('abertura de fora')
    expect(getPart('Temas').id).toBe('temas')
    expect(getPart('Temas')).not.toHaveTextContent('inventados')
  })

  it('shows which searched themes already appear, and why a market has none', () => {
    renderTiktokRound(<ContentThemesParts />, {
      data: makeThemedData({
        themes: {
          brazil: [makeSearchedTheme('ata de reunião', 'atas', true), makeSearchedTheme('pauta', null)],
          abroad: { missing: 'the tool does not let you pick the country' },
        },
      }),
    })

    const [, found, absent] = within(screen.getByRole('table', { name: 'Temas buscados: Brasil' })).getAllByRole('row')
    expect(found).toHaveTextContent('ata de reunião')
    expect(found).toHaveTextContent('Creative Center')
    expect(found).toHaveTextContent('muita busca, poucos vídeos')
    expect(found).toHaveTextContent('atas2 de 3 (2 anúncios, 0 vídeos)')
    expect(absent).toHaveTextContent('buscado, mas não apareceu nos anúncios e vídeos anotados')
    expect(absent).not.toHaveTextContent('muita busca')
    expect(screen.queryByRole('table', { name: 'Temas buscados: Exterior' })).not.toBeInTheDocument()
    expect(getPart('Temas')).toHaveTextContent('Exterior: não coletado: the tool does not let you pick the country')
  })

  it('lists the hashtags with their source and gives the reason when a list is empty', () => {
    renderTiktokRound(<ContentThemesParts />, {
      data: makeData({
        themes: { brazil: { missing: 'the search tool did not open' }, abroad: [] },
        hashtags: {
          brazil: [
            {
              tag: '#reuniao',
              note: 'nota da hashtag',
              evidence: makeTiktokAnnotationEvidence({ example: true, tool: 'Creative Center' }),
            },
          ],
          abroad: [],
        },
      }),
    })

    const brazil = screen.getByRole('region', { name: 'Hashtags em alta: Brasil' })
    expect(brazil).toHaveTextContent('#reuniaonota da hashtag')
    expect(brazil).toHaveTextContent('Creative Center')
    expect(screen.getByRole('region', { name: 'Hashtags em alta: Exterior' })).toHaveTextContent(
      /não coletado|procurado, nada encontrado/,
    )
    expect(getPart('Temas')).toHaveTextContent('Exterior: procurado, nada encontrado')
    expect(getPart('Temas')).toHaveTextContent('temas, contagens, buscas e hashtags inventados')
  })
})
