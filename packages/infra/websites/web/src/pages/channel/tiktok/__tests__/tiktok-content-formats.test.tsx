import { screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import {
  TiktokMarket,
  TiktokMediaFormat,
  TiktokVideoType,
  type TiktokAd,
  type TiktokCreator,
  type TiktokNotCollected,
} from '@/api/models/tiktok-round-data'
import {
  makeTiktokAd,
  makeTiktokAnnotationEvidence,
  makeTiktokCompetitorAd,
  makeTiktokContentSheet,
  makeTiktokCreator,
  makeTiktokRoundData,
} from '@/pages/channel/tiktok/__tests__/tiktok-round-factory'
import { renderTiktokRound } from '@/pages/channel/tiktok/__tests__/render-tiktok-round'
import { ContentFormatsParts } from '@/pages/channel/tiktok/components/chapters/content/content-formats-parts'

const COUNTS_TITLE = 'Formatos e tipos vistos nos anúncios e vídeos'

type FormatsData = {
  ads?: TiktokAd[]
  videos?: TiktokCreator[]
  notCollected?: TiktokNotCollected[]
}

function makeData({ ads = [], videos = [], notCollected = [] }: FormatsData = {}) {
  const base = makeTiktokRoundData()

  return {
    content: { ...base.content, ads },
    creators: { ...base.creators, fromTool: videos },
    notCollected,
  }
}

function makeSheetAd(sheet: Parameters<typeof makeTiktokContentSheet>[0] = {}, overrides: Partial<TiktokAd> = {}) {
  return makeTiktokAd({ sheet: makeTiktokContentSheet(sheet), ...overrides })
}

function makeAds(count: number, sheet: Parameters<typeof makeTiktokContentSheet>[0] = {}) {
  return Array.from({ length: count }, () => makeSheetAd(sheet))
}

function getMarket(title: string, market: 'Brasil' | 'Exterior') {
  return screen.getByRole('region', { name: `${title}: ${market}` })
}

function getRow(region: HTMLElement, label: string) {
  return within(region).getByText(label, { selector: 'p' }).closest('li') as HTMLElement
}

describe('TikTok content chapter, formats', () => {
  it('counts formats and video types of each market with an example, telling ads from videos', () => {
    const video = makeTiktokCreator()
    renderTiktokRound(<ContentFormatsParts />, {
      data: makeData({
        ads: [
          makeSheetAd({}, { opening: 'first demonstration' }),
          makeSheetAd({ mediaFormat: TiktokMediaFormat.CAROUSEL, videoType: null }, { opening: 'a carousel' }),
          makeSheetAd({ videoType: TiktokVideoType.TUTORIAL }, { market: TiktokMarket.ABROAD }),
        ],
        videos: [video],
      }),
    })

    const brazil = getMarket(COUNTS_TITLE, 'Brasil')
    expect(getRow(brazil, 'vídeo')).toHaveTextContent('2 de 3 (1 anúncio, 1 vídeo)')
    expect(getRow(brazil, 'vídeo')).toHaveTextContent('first demonstration')
    expect(getRow(brazil, 'carrossel')).toHaveTextContent('1 de 3 (1 anúncio, 0 vídeos)')
    expect(getRow(brazil, 'carrossel')).toHaveTextContent('a carousel')
    expect(getRow(brazil, 'demonstração')).toHaveTextContent('2 de 2 (1 anúncio, 1 vídeo)')
    expect(brazil).not.toHaveTextContent('tutorial')
    expect(getRow(getMarket(COUNTS_TITLE, 'Exterior'), 'tutorial')).toHaveTextContent('1 de 1')
    expect(document.getElementById('formatos')).toHaveTextContent('Formatos e resultado')
  })

  it('warns about a small sample with 4 items and not with 5', () => {
    renderTiktokRound(<ContentFormatsParts />, {
      data: makeData({
        ads: [...makeAds(4), ...Array.from({ length: 5 }, () => makeSheetAd({}, { market: TiktokMarket.ABROAD }))],
      }),
    })

    const brazil = getMarket(COUNTS_TITLE, 'Brasil')
    const abroad = getMarket(COUNTS_TITLE, 'Exterior')
    expect(within(brazil).getAllByText('amostra pequena')).toHaveLength(2)
    expect(getRow(brazil, 'vídeo')).toHaveTextContent('poucos para comparar')
    expect(within(abroad).queryByText('amostra pequena')).not.toBeInTheDocument()
    expect(getRow(abroad, 'vídeo')).not.toHaveTextContent('poucos para comparar')
  })

  it('counts apart what nobody could tell', () => {
    renderTiktokRound(<ContentFormatsParts />, {
      data: makeData({ ads: [...makeAds(2), ...makeAds(1, { videoType: TiktokVideoType.UNKNOWN })] }),
    })

    expect(getRow(getMarket(COUNTS_TITLE, 'Brasil'), 'não dá para saber')).toHaveTextContent('1 de 3, contado à parte')
  })

  it('gives the reason the round declared for a format the tool does not show, and never a zero', () => {
    renderTiktokRound(<ContentFormatsParts />, {
      data: makeData({
        ads: makeAds(2),
        notCollected: [{ item: 'Formato: carrossel', reason: 'a ferramenta não mostra este formato' }],
      }),
    })

    const brazil = getMarket(COUNTS_TITLE, 'Brasil')
    expect(brazil).toHaveTextContent('carrossel sem dado: a ferramenta não mostra este formato')
    expect(brazil).toHaveTextContent('imagem não apareceu nos 2 itens anotados')
    expect(brazil).not.toHaveTextContent('0 de 2')
    const abroad = getMarket(COUNTS_TITLE, 'Exterior')
    expect(within(abroad).getAllByText('sem dado: nada anotado neste mercado')).toHaveLength(2)
    expect(abroad).not.toHaveTextContent('não apareceu')
  })

  it('says when no annotated item is a video', () => {
    renderTiktokRound(<ContentFormatsParts />, {
      data: makeData({ ads: makeAds(1, { mediaFormat: TiktokMediaFormat.IMAGE, videoType: null }) }),
    })

    const brazil = getMarket(COUNTS_TITLE, 'Brasil')
    expect(brazil).toHaveTextContent('Tipo de vídeo: nenhum vídeo entre os itens anotados')
    expect(brazil).toHaveTextContent('carrossel não apareceu no único item anotado')
    expect(within(brazil).queryByText('sem dado: nada anotado neste mercado')).not.toBeInTheDocument()
  })

  it('leaves the European ads of the competitors out of the counts', () => {
    const base = makeTiktokRoundData()
    renderTiktokRound(<ContentFormatsParts />, {
      data: {
        ...makeData({ ads: makeAds(1) }),
        competitors: {
          ...base.competitors,
          ads: [
            makeTiktokCompetitorAd({
              opening: 'seen only in Europe',
              sheet: makeTiktokContentSheet({ videoType: TiktokVideoType.SKIT }),
            }),
          ],
        },
      },
    })

    expect(getRow(getMarket(COUNTS_TITLE, 'Brasil'), 'vídeo')).toHaveTextContent('1 de 1')
    expect(document.getElementById('formatos')).not.toHaveTextContent('encenação')
    expect(document.getElementById('formatos')).not.toHaveTextContent('seen only in Europe')
  })

  it('marks the counts as example only when an item is invented', () => {
    renderTiktokRound(<ContentFormatsParts />, { data: makeData({ ads: makeAds(1) }) })

    expect(document.getElementById('formatos')).not.toHaveTextContent('inventados')
  })

  it('tells that the counts were invented', () => {
    const evidence = makeTiktokAnnotationEvidence({ example: true })
    renderTiktokRound(<ContentFormatsParts />, { data: makeData({ ads: [makeSheetAd({}, { evidence })] }) })

    expect(document.getElementById('formatos')).toHaveTextContent('inventados, para mostrar o formato da tela')
  })
})

const RESULTS_TITLE = 'Anúncios desta rodada: só a categoria do seu produto, um a um'

function getResult(opening: string) {
  return within(getResultList()).getByText(`“${opening}”`).closest('li') as HTMLElement
}

function getResultList() {
  return screen.getByRole('heading', { level: 3, name: RESULTS_TITLE }).parentElement as HTMLElement
}

function getResults(market: 'Brasil' | 'Exterior') {
  return within(getResultList()).getByRole('region', { name: `${RESULTS_TITLE}: ${market}` })
}

describe('TikTok content chapter, results ad by ad', () => {
  it('groups the ads by format and type, each with likes, click range as annotated and link', () => {
    const evidence = makeTiktokAnnotationEvidence({ url: 'https://example.com/ad' })
    renderTiktokRound(<ContentFormatsParts />, {
      data: makeData({
        ads: [
          makeSheetAd({}, { opening: 'demo ad', clickRank: '23% com mais cliques', evidence }),
          makeSheetAd(
            { mediaFormat: TiktokMediaFormat.CAROUSEL, videoType: null },
            { opening: 'carousel ad', clickRank: 'entre os 40% com mais cliques' },
          ),
        ],
        videos: [makeTiktokCreator()],
      }),
    })

    const brazil = getResults('Brasil')
    expect(within(brazil).getByRole('heading', { level: 4, name: /^vídeo, demonstração/ })).toHaveTextContent('1 anúncio')
    expect(within(brazil).getByRole('heading', { level: 4, name: /^carrossel/ })).toBeInTheDocument()
    expect(getResult('demo ad')).toHaveTextContent('curtidas1,2 mil')
    expect(getResult('demo ad')).toHaveTextContent('cliquesentre os 23% com mais cliques')
    expect(getResult('carousel ad')).toHaveTextContent('cliquesentre os 40% com mais cliques')
    expect(getResult('carousel ad')).not.toHaveTextContent('entre os entre os')
    expect(within(getResult('demo ad')).getByRole('link', { name: 'abrir' })).toHaveAttribute(
      'href',
      'https://example.com/ad',
    )
    expect(brazil).not.toHaveTextContent('video-of')
    expect(within(brazil).getAllByRole('listitem')).toHaveLength(2)
  })

  it('says there is no data for likes or click range that are missing, and keeps the ad', () => {
    const missing = { missing: 'the tool did not show it' }
    renderTiktokRound(<ContentFormatsParts />, {
      data: makeData({ ads: [makeSheetAd({}, { opening: 'bare ad', likes: missing, clickRank: missing })] }),
    })

    expect(getResult('bare ad')).toHaveTextContent('curtidassem dado')
    expect(getResult('bare ad')).toHaveTextContent('cliquessem dado')
    expect(getResult('bare ad').querySelector('dl')).not.toHaveTextContent(/\d/)
    expect(getRow(getMarket(COUNTS_TITLE, 'Brasil'), 'vídeo')).toHaveTextContent('1 de 1')
  })

  it('tells there are too few to compare with 4 ads and not with 5, keeping the annotated order', () => {
    const fewer = ['1', '900', '5', '30'].map((likes) => makeSheetAd({}, { likes, opening: `brazil ${likes}` }))
    const enough = Array.from({ length: 5 }, () => makeSheetAd({}, { market: TiktokMarket.ABROAD }))
    renderTiktokRound(<ContentFormatsParts />, { data: makeData({ ads: [...fewer, ...enough] }) })

    const brazil = getResults('Brasil')
    expect(within(brazil).getByRole('heading', { level: 4 })).toHaveTextContent('poucos para comparar')
    expect(within(getResults('Exterior')).getByRole('heading', { level: 4 })).not.toHaveTextContent('poucos')
    expect(within(brazil).getByText('ver mais 3')).toBeInTheDocument()
    const openings = within(brazil)
      .getAllByRole('listitem', { hidden: true })
      .map((item) => item.querySelector('p')?.textContent)
    expect(openings).toEqual(['“brazil 1”', '“brazil 900”', '“brazil 5”', '“brazil 30”'])
  })

  it('still lists an ad whose format nobody could tell', () => {
    renderTiktokRound(<ContentFormatsParts />, {
      data: makeData({
        ads: [makeSheetAd({ mediaFormat: TiktokMediaFormat.UNKNOWN, videoType: null }, { opening: 'unclear ad' })],
      }),
    })

    const brazil = getResults('Brasil')
    expect(within(brazil).getByRole('heading', { level: 4 })).toHaveTextContent('não dá para saber')
    expect(getResult('unclear ad')).toBeInTheDocument()
  })

  it('says which market had no ad and that nothing here proves a winning format', () => {
    renderTiktokRound(<ContentFormatsParts />, { data: makeData({ ads: makeAds(1) }) })

    expect(getResultList()).toHaveTextContent('Exteriorsem dado: nenhum anúncio coletado nesta rodada')
    expect(document.getElementById('formatos')).toHaveTextContent(
      'Nem a leitura abaixo nem os estudos publicados acima provam qual formato é melhor para o seu produto.',
    )
  })
})
