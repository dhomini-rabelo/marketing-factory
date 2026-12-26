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
