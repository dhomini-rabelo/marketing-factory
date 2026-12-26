import { cleanup, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import {
  TiktokMarket,
  TiktokMediaFormat,
  TiktokQueryStatus,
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
import { AdsVideosSection } from '@/pages/channel/tiktok/components/chapters/content/ads-videos-section'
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

    expect(getResultList()).toHaveTextContent('Exteriorprocurado, nada encontrado')
    expect(document.getElementById('formatos')).toHaveTextContent(
      'Nem a leitura abaixo nem os estudos publicados acima provam qual formato é melhor para o seu produto.',
    )
  })
})

const ADS_TITLE = 'Anúncios da categoria'

function getAdsPart() {
  return document.getElementById('anuncios') as HTMLElement
}

async function openSheet(market: HTMLElement, opening: string) {
  await userEvent.click(within(market).getByRole('button', { name: new RegExp(`^Ficha de .*: ${opening}$`) }))
}

function getField(market: HTMLElement, label: string) {
  return within(market).getByText(label, { selector: 'dt' }).nextElementSibling as HTMLElement
}

describe('TikTok content chapter, annotated ads', () => {
  it('lists each market apart with the opening, publisher, format, likes and clicks, and the rest of the 12 on demand', async () => {
    const ads = Array.from({ length: 12 }, (_, offset) =>
      makeSheetAd({}, { opening: `brazil ad ${offset + 1}`, advertiser: 'Acme', clickRank: '23% com mais cliques' }),
    )
    renderTiktokRound(<ContentFormatsParts />, {
      data: makeData({ ads: [...ads, makeSheetAd({}, { market: TiktokMarket.ABROAD, opening: 'abroad ad' })] }),
    })

    const brazil = getMarket(ADS_TITLE, 'Brasil')
    const [, firstRow] = within(brazil).getAllByRole('row')
    expect(firstRow).toHaveTextContent('brazil ad 1')
    expect(firstRow).toHaveTextContent('Acme')
    expect(firstRow).toHaveTextContent('demonstração')
    expect(firstRow).toHaveTextContent('informal')
    expect(firstRow).toHaveTextContent('meeting notes')
    expect(firstRow).toHaveTextContent('1,2 mil curtidas')
    expect(firstRow).toHaveTextContent('entre os 23% com mais cliques')
    expect(brazil).not.toHaveTextContent('brazil ad 6')
    expect(brazil).not.toHaveTextContent('abroad ad')
    await userEvent.click(within(brazil).getByRole('button', { name: 'ver mais 7' }))
    expect(brazil).toHaveTextContent('brazil ad 12')
    expect(getMarket(ADS_TITLE, 'Exterior')).toHaveTextContent('abroad ad')
  })

  it('opens the full sheet of an ad with its date and a link that may be gone', async () => {
    const evidence = makeTiktokAnnotationEvidence({ url: 'https://example.com/ad' })
    const sheet = { onScreenText: 'words on screen', about: 'what it is about' }
    renderTiktokRound(<ContentFormatsParts />, {
      data: makeData({ ads: [makeSheetAd(sheet, { opening: 'open me', evidence })] }),
    })

    const brazil = getMarket(ADS_TITLE, 'Brasil')
    await openSheet(brazil, 'open me')

    expect(brazil).toHaveTextContent('Texto na tela: “words on screen”')
    expect(brazil).toHaveTextContent('what it is about')
    expect(getField(brazil, 'Tema')).toHaveTextContent('meeting notes')
    expect(getField(brazil, 'Tema')).toHaveTextContent('Hipótese')
    expect(getField(brazil, 'Dor')).toHaveTextContent('forgetting what was agreed')
    expect(getField(brazil, 'Promessa')).toHaveTextContent('automatic summary')
    expect(getField(brazil, 'Chamada')).toHaveTextContent('testar grátis')
    expect(getField(brazil, 'Formato')).toHaveTextContent('vídeo')
    expect(getField(brazil, 'Tipo')).toHaveTextContent('demonstração')
    expect(getField(brazil, 'Tom')).toHaveTextContent('informal')
    expect(getField(brazil, 'Humor')).toHaveTextContent('não')
    expect(getField(brazil, 'Quem fala')).toHaveTextContent('criador')
    expect(getField(brazil, 'Produto nos 3 primeiros segundos')).toHaveTextContent('sim')
    expect(getField(brazil, 'Resultado')).toHaveTextContent('1,2 mil curtidas')
    expect(brazil).toHaveTextContent('visto em')
    expect(within(brazil).getByRole('link', { name: 'ver anúncio (pode ter saído do ar)' })).toHaveAttribute(
      'href',
      'https://example.com/ad',
    )
  })

  it('keeps the annotation and the date of an ad with no link', async () => {
    renderTiktokRound(<ContentFormatsParts />, { data: makeData({ ads: [makeSheetAd({}, { opening: 'no link' })] }) })

    const brazil = getMarket(ADS_TITLE, 'Brasil')
    await openSheet(brazil, 'no link')

    expect(brazil).toHaveTextContent('Creative Center · visto em')
    expect(within(brazil).queryByRole('link')).not.toBeInTheDocument()
  })

  it('says there is no data for missing likes and clicks', () => {
    const missing = { missing: 'the tool did not show it' }
    renderTiktokRound(<ContentFormatsParts />, {
      data: makeData({ ads: [makeSheetAd({}, { likes: missing, clickRank: missing })] }),
    })

    const brazil = getMarket(ADS_TITLE, 'Brasil')
    expect(brazil).toHaveTextContent('curtidas: sem dado')
    expect(brazil).toHaveTextContent('cliques: sem dado')
  })

  it('warns about a small sample below 5 ads in the market, without naming the most repeated format', () => {
    const abroad = [
      ...Array.from({ length: 3 }, () => makeSheetAd({}, { market: TiktokMarket.ABROAD })),
      ...Array.from({ length: 2 }, () =>
        makeSheetAd({ mediaFormat: TiktokMediaFormat.CAROUSEL, videoType: null }, { market: TiktokMarket.ABROAD }),
      ),
    ]
    renderTiktokRound(<ContentFormatsParts />, { data: makeData({ ads: [...makeAds(4), ...abroad] }) })

    const brazil = getMarket(ADS_TITLE, 'Brasil')
    expect(brazil).toHaveTextContent('amostra pequena: 4 anúncios')
    expect(brazil).not.toHaveTextContent('Formato que mais se repete:')
    expect(getMarket(ADS_TITLE, 'Exterior')).toHaveTextContent('Formato que mais se repete: vídeo, em 3 de 5 anúncios')
    expect(getMarket(ADS_TITLE, 'Exterior')).not.toHaveTextContent('amostra pequena')
    expect(getAdsPart()).toHaveTextContent('Anúncio não prova resultado de vídeo comum.')
  })

  it('names every format tied at the top and says when none repeats', () => {
    const carousel = { mediaFormat: TiktokMediaFormat.CAROUSEL, videoType: null }
    const image = { mediaFormat: TiktokMediaFormat.IMAGE, videoType: null }
    const other = (name: string) => ({ mediaFormat: { other: name }, videoType: null })
    const abroad = [TiktokMediaFormat.VIDEO, TiktokMediaFormat.CAROUSEL, TiktokMediaFormat.IMAGE]
      .map((mediaFormat) => makeSheetAd({ mediaFormat }, { market: TiktokMarket.ABROAD }))
      .concat(['story', 'live'].map((name) => makeSheetAd(other(name), { market: TiktokMarket.ABROAD })))
    renderTiktokRound(<ContentFormatsParts />, {
      data: makeData({ ads: [...makeAds(2), ...makeAds(2, carousel), ...makeAds(1, image), ...abroad] }),
    })

    expect(getMarket(ADS_TITLE, 'Brasil')).toHaveTextContent(
      'Formato que mais se repete: vídeo e carrossel, em 2 de 5 anúncios cada',
    )
    expect(getMarket(ADS_TITLE, 'Exterior')).toHaveTextContent('Nenhum formato se repete entre os 5 anúncios')
  })

  it('counts the ads whose format cannot be known before claiming that none repeats', () => {
    const unknown = { mediaFormat: TiktokMediaFormat.UNKNOWN, videoType: null }
    const carousel = { mediaFormat: TiktokMediaFormat.CAROUSEL, videoType: null }
    const abroad = [undefined, undefined, carousel, unknown, unknown].map((sheet) =>
      makeSheetAd(sheet, { market: TiktokMarket.ABROAD }),
    )
    renderTiktokRound(<ContentFormatsParts />, {
      data: makeData({ ads: [...makeAds(1), ...makeAds(4, unknown), ...abroad] }),
    })

    expect(getMarket(ADS_TITLE, 'Brasil')).toHaveTextContent(
      'Em 4 de 5 anúncios não dá para saber o formato, sem apontar o que mais se repete',
    )
    expect(getMarket(ADS_TITLE, 'Brasil')).not.toHaveTextContent('Nenhum formato se repete')
    expect(getMarket(ADS_TITLE, 'Exterior')).toHaveTextContent(
      'Formato que mais se repete: vídeo, em 2 de 5 anúncios; em 2 não dá para saber',
    )
  })

  it('says why Brazil has no ads, without putting European ads in their place', () => {
    const base = makeTiktokRoundData()
    const reason = 'o Brasil não aparece nesta ferramenta'
    renderTiktokRound(<ContentFormatsParts />, {
      data: {
        ...makeData({ ads: [makeSheetAd({}, { market: TiktokMarket.ABROAD })] }),
        queries: base.queries.map((query) =>
          [24, 25].includes(query.number) ? { ...query, status: TiktokQueryStatus.NOT_SEEN, reason } : query,
        ),
        competitors: { ...base.competitors, ads: [makeTiktokCompetitorAd({ opening: 'seen only in Europe' })] },
      },
    })

    expect(getAdsPart()).toHaveTextContent(`Brasilnão coletado: ${reason}`)
    expect(screen.queryByRole('region', { name: `${ADS_TITLE}: Brasil` })).not.toBeInTheDocument()
    expect(getAdsPart()).not.toHaveTextContent('seen only in Europe')
  })

  it('tells that the ads were invented only when an item is an example', () => {
    renderTiktokRound(<ContentFormatsParts />, { data: makeData({ ads: makeAds(1) }) })
    expect(getAdsPart()).not.toHaveTextContent('inventados')
    cleanup()

    const evidence = makeTiktokAnnotationEvidence({ example: true })
    renderTiktokRound(<ContentFormatsParts />, { data: makeData({ ads: [makeSheetAd({}, { evidence })] }) })

    expect(getAdsPart()).toHaveTextContent('inventados, para mostrar o formato da tabela')
  })
})

const VIDEOS_TITLE = 'Vídeos de criador'

function makeVideo(video: Partial<TiktokCreator['video']> = {}, overrides: Partial<TiktokCreator> = {}) {
  const creator = makeTiktokCreator(overrides)

  return { ...creator, video: { ...creator.video, ...video } }
}

describe('TikTok content chapter, annotated creator videos', () => {
  it('lists the videos of each market apart from the ads, with the creator and the views', () => {
    renderTiktokRound(<ContentFormatsParts />, {
      data: makeData({
        ads: [makeSheetAd({}, { opening: 'an ad' })],
        videos: [
          makeVideo({ opening: 'brazil video', views: '5 mil' }, { handle: '@ana' }),
          makeVideo({ opening: 'abroad video' }, { market: TiktokMarket.ABROAD }),
        ],
      }),
    })

    const brazil = getMarket(VIDEOS_TITLE, 'Brasil')
    expect(within(brazil).getByRole('columnheader', { name: 'Visualizações' })).toBeInTheDocument()
    expect(brazil).toHaveTextContent('brazil video')
    expect(brazil).toHaveTextContent('@ana')
    expect(brazil).toHaveTextContent('5 mil')
    expect(brazil).not.toHaveTextContent('curtidas')
    expect(brazil).not.toHaveTextContent('an ad')
    expect(brazil).not.toHaveTextContent('abroad video')
    expect(getMarket(VIDEOS_TITLE, 'Exterior')).toHaveTextContent('abroad video')
    expect(getMarket(ADS_TITLE, 'Brasil')).not.toHaveTextContent('brazil video')
  })

  it('opens the full sheet of a video with its views and a link that may be gone', async () => {
    const evidence = makeTiktokAnnotationEvidence({ url: 'https://example.com/video' })
    renderTiktokRound(<ContentFormatsParts />, {
      data: makeData({ videos: [makeVideo({ opening: 'open me', evidence })] }),
    })

    const brazil = getMarket(VIDEOS_TITLE, 'Brasil')
    await openSheet(brazil, 'open me')

    expect(getField(brazil, 'Chamada')).toHaveTextContent('seguir')
    expect(getField(brazil, 'Visualizações')).toHaveTextContent('5 mil')
    expect(within(brazil).queryByText('Resultado', { selector: 'dt' })).not.toBeInTheDocument()
    expect(within(brazil).getByRole('link', { name: 'ver vídeo (pode ter saído do ar)' })).toHaveAttribute(
      'href',
      'https://example.com/video',
    )
  })

  it('says there is no data for missing views and keeps the video', () => {
    renderTiktokRound(<ContentFormatsParts />, {
      data: makeData({ videos: [makeVideo({ opening: 'no views', views: { missing: 'not shown' } })] }),
    })

    const brazil = getMarket(VIDEOS_TITLE, 'Brasil')
    expect(brazil).toHaveTextContent('no views')
    expect(within(brazil).getByText('sem dado')).toHaveAttribute('title', 'não coletado: not shown')
  })

  it('says why a market has no creator video', () => {
    renderTiktokRound(<ContentFormatsParts />, { data: makeData({ videos: [makeVideo()] }) })

    expect(getAdsPart()).toHaveTextContent('Exteriorprocurado, nada encontrado')
    expect(screen.queryByRole('region', { name: `${VIDEOS_TITLE}: Exterior` })).not.toBeInTheDocument()
  })

  it('tells that the videos were invented', () => {
    const evidence = makeTiktokAnnotationEvidence({ example: true })
    renderTiktokRound(<ContentFormatsParts />, { data: makeData({ videos: [makeVideo({ evidence })] }) })

    expect(getAdsPart()).toHaveTextContent('inventados, para mostrar o formato da tabela')
  })
})

describe('TikTok content chapter, ads and videos tables', () => {
  it('quotes no empty text and shows in the sheet why a result is missing', async () => {
    const missing = { missing: 'the tool did not show it' }
    const ad = makeSheetAd({ onScreenText: '' }, { opening: '', likes: missing, clickRank: missing })
    const { video: baseVideo } = makeTiktokCreator()
    const video = makeTiktokCreator({ video: { ...baseVideo, views: { missing: 'the profile hides it' } } })
    const data = { ...makeTiktokRoundData(), ...makeData({ ads: [ad], videos: [video] }) }
    renderTiktokRound(<AdsVideosSection data={data} />, { data })

    const ads = screen.getByRole('table', { name: 'Anúncios da categoria' })
    const videos = screen.getByRole('table', { name: 'Vídeos de criador' })
    expect(ads).toHaveTextContent('sem abertura anotada')
    expect(ads).not.toHaveTextContent('“”')
    expect(ads).not.toHaveTextContent('não coletado: the tool did not show it')

    await userEvent.click(within(ads).getByRole('button', { name: /^Ficha de/ }))
    await userEvent.click(within(videos).getByRole('button', { name: /^Ficha de/ }))

    expect(ads).toHaveTextContent('Texto na tela: sem texto na tela')
    expect(ads).not.toHaveTextContent('“”')
    expect(within(ads).getAllByText('não coletado: the tool did not show it')).toHaveLength(2)
    expect(within(videos).getByText('não coletado: the profile hides it')).toBeInTheDocument()
  })
})
