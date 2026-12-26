import { screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import {
  TiktokCallToAction,
  TiktokMarket,
  TiktokSpeaker,
  TiktokStatementKind,
  TiktokTone,
  TiktokYesNo,
  type TiktokAd,
  type TiktokContentSheet,
  type TiktokContentStudy,
} from '@/api/models/tiktok-round-data'
import {
  makeTiktokAd,
  makeTiktokAnnotationEvidence,
  makeTiktokContentSheet,
  makeTiktokCreator,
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
    expect(absent).toHaveTextContent('a ferramenta não indicou')
    expect(screen.queryByRole('table', { name: 'Temas buscados: Exterior' })).not.toBeInTheDocument()
    expect(getPart('Temas')).toHaveTextContent('Exterior: não coletado: the tool does not let you pick the country')
  })

  it('links the literal example of a theme to where it was seen', () => {
    const evidence = makeTiktokAnnotationEvidence({ url: 'https://ads.tiktok.com/example' })
    renderTiktokRound(<ContentThemesParts />, { data: makeThemedData({ ads: [makeTiktokAd({ evidence })] }) })

    const brazil = within(screen.getByRole('region', { name: 'Temas nos anúncios e vídeos anotados: Brasil' }))
    expect(brazil.getByRole('link', { name: 'abrir' })).toHaveAttribute('href', 'https://ads.tiktok.com/example')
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
    expect(getPart('Temas')).toHaveTextContent(
      'Exterior: não coletado: nenhuma consulta do roteiro cobre os temas do exterior',
    )
    expect(getPart('Temas')).toHaveTextContent('temas, contagens, buscas e hashtags inventados')
  })
})

function makeSpokenAd(opening: string, sheet: Partial<TiktokContentSheet> = {}, ad: Partial<TiktokAd> = {}) {
  const evidence = makeTiktokAnnotationEvidence({ url: 'https://ads.tiktok.com/ad' })

  return makeTiktokAd({ opening, sheet: makeTiktokContentSheet(sheet), evidence, ...ad })
}

function makeDataWithVideo(ads: TiktokAd[], sheet: Partial<TiktokContentSheet> = {}) {
  const creator = makeTiktokCreator()
  const video = { ...creator.video, opening: 'abertura do vídeo', sheet: makeTiktokContentSheet(sheet) }

  return {
    ...makeData({ ads }),
    creators: { ...makeTiktokRoundData().creators, fromTool: [{ ...creator, video }] },
  }
}

function getMarketRegion(title: string, market = 'Brasil') {
  return screen.getByRole('region', { name: `${title}: ${market}` })
}

function getRows(title: string) {
  return within(getMarketRegion(title)).getAllByRole('listitem')
}

describe('TikTok content chapter, communication', () => {
  it('counts tone, humor and speaker of each market, with the unknown ones apart', () => {
    const abroad = [1, 2, 3, 4, 5].map((number) =>
      makeSpokenAd(`abroad ${number}`, {}, { market: TiktokMarket.ABROAD }),
    )
    const ads = [
      makeSpokenAd('um'),
      makeSpokenAd('dois', { humor: TiktokYesNo.YES }),
      makeSpokenAd('três', { speaker: TiktokSpeaker.COMPANY_PERSON }),
      makeSpokenAd('quatro', {
        tone: TiktokTone.FORMAL,
        humor: TiktokYesNo.UNKNOWN,
        speaker: TiktokSpeaker.UNKNOWN,
      }),
    ]
    renderTiktokRound(<ContentThemesParts />, { data: makeThemedData({ ads: [...ads, ...abroad] }) })

    const [informal, formal] = getRows('Aberturas por tom')
    expect(informal).toHaveTextContent('informal3 de 4 (3 anúncios, 0 vídeos)')
    expect(formal).toHaveTextContent('formal1 de 4 (1 anúncio, 0 vídeos)')
    const speaking = getMarketRegion('Humor e quem fala')
    expect(speaking).toHaveTextContent('sem humor2 de 4')
    expect(speaking).toHaveTextContent('com humor1 de 4')
    expect(speaking).toHaveTextContent('criador2 de 4')
    expect(speaking).toHaveTextContent('pessoa da empresa1 de 4')
    expect(within(speaking).getAllByText('1 de 4, contado à parte')).toHaveLength(2)
    expect(within(speaking).getAllByText('não dá para saber')).toHaveLength(2)
    expect(getMarketRegion('Aberturas por tom')).toHaveTextContent('amostra pequena')
    expect(getMarketRegion('Aberturas por tom', 'Exterior')).not.toHaveTextContent('amostra pequena')
    expect(getPart('Comunicação').id).toBe('comunicacao')
    expect(getPart('Comunicação')).not.toHaveTextContent('inventadas')
    expect(getPart('Comunicação')).toHaveTextContent('Anúncio não prova resultado de vídeo comum.')
  })

  it('reads up to three openings of each tone, with publisher, format and link', () => {
    const informal = ['um', 'dois', 'três', 'quatro'].map((opening) => makeSpokenAd(`abertura ${opening}`))
    const neutral = makeSpokenAd('abertura neutra', { tone: TiktokTone.NEUTRAL }, { advertiser: 'Anunciante Neutro' })
    renderTiktokRound(<ContentThemesParts />, {
      data: makeDataWithVideo([...informal, neutral], { tone: TiktokTone.NEUTRAL }),
    })

    const [informalRow, neutralRow] = getRows('Aberturas por tom')
    expect(informalRow).toHaveTextContent('informal4 de 6 (4 anúncios, 0 vídeos)')
    expect(within(informalRow).getAllByText(/^“abertura /)).toHaveLength(3)
    expect(informalRow).toHaveTextContent('ver mais 2 frases')
    expect(neutralRow).toHaveTextContent('neutro2 de 6 (1 anúncio, 1 vídeo)')
    expect(within(neutralRow).getAllByText(/^“abertura /)).toHaveLength(2)
    expect(neutralRow).toHaveTextContent('Anunciante Neutro· vídeo')
    expect(within(neutralRow).getByRole('link', { name: 'abrir' })).toHaveAttribute(
      'href',
      'https://ads.tiktok.com/ad',
    )
  })

  it('lists the pains, promises, calls and on-screen texts that repeat, flagging what was seen once', () => {
    const statement = (text: string): TiktokContentSheet['pain'] => ({ kind: TiktokStatementKind.HYPOTHESIS, text })
    const repeated = { pain: statement('perde a ata'), promise: statement('ata pronta'), onScreenText: 'Chega de ata' }
    const ads = [
      makeSpokenAd('um', repeated),
      makeSpokenAd('dois', repeated),
      makeSpokenAd(
        'três',
        { pain: statement('perde o prazo'), promise: statement('nada escapa'), onScreenText: 'Só uma vez' },
        { callToAction: TiktokCallToAction.NONE },
      ),
    ]
    renderTiktokRound(<ContentThemesParts />, { data: makeThemedData({ ads }) })

    for (const [title, label] of [
      ['Dores', 'perde a ata'],
      ['Promessas', 'ata pronta'],
      ['Textos na tela', 'Chega de ata'],
    ]) {
      const [first, second] = getRows(title)
      expect(first).toHaveTextContent(`${label}2 de 3 (2 anúncios, 0 vídeos)`)
      expect(first).not.toHaveTextContent('visto uma vez')
      expect(within(first).getAllByRole('link', { name: 'abrir' })).not.toHaveLength(0)
      expect(second).toHaveTextContent('1 de 3')
    }
    expect(getRows('Dores')[1]).toHaveTextContent('visto uma vez')
    expect(getRows('Promessas')[1]).toHaveTextContent('visto uma vez')
    const [trial, none] = getRows('Chamadas')
    expect(trial).toHaveTextContent('testar grátis2 de 3')
    expect(none).toHaveTextContent('sem chamada1 de 3')
  })

  it('shows examples of on-screen texts when none repeats, keeping the sample size and the missing ones', () => {
    const ads = [
      makeSpokenAd('um', { onScreenText: 'texto um' }),
      makeSpokenAd('dois', { onScreenText: 'texto dois' }),
      makeSpokenAd('três', { onScreenText: 'texto três' }),
      makeSpokenAd('quatro', { onScreenText: '' }),
      makeSpokenAd('fora', { onScreenText: 'texto de fora' }, { market: TiktokMarket.ABROAD }),
    ]
    renderTiktokRound(<ContentThemesParts />, { data: makeDataWithVideo(ads, { onScreenText: 'texto do vídeo' }) })

    const brazil = getMarketRegion('Textos na tela')
    expect(brazil).toHaveTextContent('4 textos em 5 itens, todos vistos uma vez. Exemplos:')
    expect(brazil).toHaveTextContent('“texto um”')
    expect(brazil).toHaveTextContent('“texto dois”')
    expect(brazil).toHaveTextContent('“texto do vídeo”')
    expect(brazil).not.toHaveTextContent('texto três')
    expect(brazil).toHaveTextContent('sem texto na tela1 de 5')
    expect(brazil).not.toHaveTextContent('amostra pequena')
    const abroad = getMarketRegion('Textos na tela', 'Exterior')
    expect(abroad).toHaveTextContent('1 texto em 1 item,')
    expect(abroad).toHaveTextContent('amostra pequena')
    expect(within(abroad).getByRole('link', { name: 'abrir' })).toBeInTheDocument()
  })

  it('marks invented sheets as example and says when a market has nothing annotated', () => {
    const evidence = makeTiktokAnnotationEvidence({ example: true })
    renderTiktokRound(<ContentThemesParts />, {
      data: makeThemedData({ ads: [makeSpokenAd('um', {}, { evidence })] }),
    })

    expect(getPart('Comunicação')).toHaveTextContent('frases, marcas e contagens inventadas')
    for (const title of ['Aberturas por tom', 'Dores', 'Promessas', 'Chamadas', 'Textos na tela']) {
      expect(getMarketRegion(title, 'Exterior')).toHaveTextContent('sem dado: nada anotado neste mercado')
    }
  })
})
