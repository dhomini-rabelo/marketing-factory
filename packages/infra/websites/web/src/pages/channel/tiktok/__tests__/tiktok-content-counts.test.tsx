import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import {
  TiktokMediaFormat,
  TiktokTone,
  type TiktokAd,
  type TiktokInsideVideo,
  type TiktokRoundData,
} from '@/api/models/tiktok-round-data'
import {
  makeTiktokAd,
  makeTiktokContentSheet,
  makeTiktokCreator,
  makeTiktokRoundData,
} from '@/pages/channel/tiktok/__tests__/tiktok-round-factory'
import { renderTiktokRound } from '@/pages/channel/tiktok/__tests__/render-tiktok-round'
import { AdsVideosSection } from '@/pages/channel/tiktok/components/chapters/content/ads-videos-section'
import { ContentCommunication } from '@/pages/channel/tiktok/components/chapters/content/content-communication'
import { ContentSection } from '@/pages/channel/tiktok/components/chapters/content/content-section'
import { ContentThemes } from '@/pages/channel/tiktok/components/chapters/content/content-themes'
import { FormatsSection } from '@/pages/channel/tiktok/components/chapters/content/formats-section'
import { makeInsidePages } from '@/pages/channel/tiktok/utils/__tests__/inside-pages'

const UNCONFIRMED_ONE = '1 vídeo visto por dentro tem país não confirmado e fica fora destas contagens.'
const UNCONFIRMED_TWO = '2 vídeos vistos por dentro têm país não confirmado e ficam fora destas contagens.'

function makeCountedSheet() {
  return makeTiktokContentSheet({
    theme: { ...makeTiktokContentSheet().theme, text: 'action items' },
    mediaFormat: TiktokMediaFormat.CAROUSEL,
    videoType: null,
    tone: TiktokTone.FORMAL,
  })
}

function makeAds(): TiktokAd[] {
  return Array.from({ length: 7 }, (_, index) =>
    makeTiktokAd(index < 3 ? { sheet: makeCountedSheet() } : {}),
  )
}

function makeBrazilianVideos(): Partial<TiktokInsideVideo>[] {
  return Array.from({ length: 5 }, (_, index) => ({
    country: 'BR',
    sheet: index < 2 ? makeCountedSheet() : makeTiktokContentSheet(),
  }))
}

function makePagesData(videos: Partial<TiktokInsideVideo>[], ads: TiktokAd[] = makeAds()): Partial<TiktokRoundData> {
  const base = makeTiktokRoundData()

  return {
    scriptVersion: 2,
    tiktokPages: makeInsidePages(videos),
    content: { ...base.content, ads },
    creators: { ...base.creators, fromTool: [makeTiktokCreator()] },
  }
}

function renderCountedParts(data: Partial<TiktokRoundData>) {
  const roundData = makeTiktokRoundData(data)

  renderTiktokRound(
    <>
      <ContentThemes />
      <ContentCommunication />
      <FormatsSection data={roundData} />
    </>,
    { data: roundData },
  )
}

function getPart(id: string) {
  return document.getElementById(id) as HTMLElement
}

function getRow(title: string, label: string) {
  const region = screen.getByRole('region', { name: `${title}: Brasil` })

  return within(region).getByText(label, { selector: 'p' }).closest('li') as HTMLElement
}

describe('TikTok content chapter, counts with the videos watched inside', () => {
  it('counts 5 of 12 telling ads from videos in themes, communication and formats', () => {
    renderCountedParts(makePagesData(makeBrazilianVideos()))

    const count = '5 de 12 (3 anúncios, 2 vídeos)'
    expect(getRow('Temas nos anúncios e vídeos anotados', 'action items')).toHaveTextContent(count)
    expect(getRow('Aberturas por tom', 'formal')).toHaveTextContent(count)
    expect(getRow('Formatos e tipos vistos nos anúncios e vídeos', 'carrossel')).toHaveTextContent(count)
    expect(screen.queryByText(/país não confirmado e fica/)).not.toBeInTheDocument()
  })

  it.each([
    { unconfirmed: 1, warning: UNCONFIRMED_ONE },
    { unconfirmed: 2, warning: UNCONFIRMED_TWO },
  ])('warns in each part that $unconfirmed video(s) of unconfirmed country are left out', ({ unconfirmed, warning }) => {
    const unknown: Partial<TiktokInsideVideo>[] = Array.from({ length: unconfirmed }, () => ({
      country: { missing: 'a página não diz' },
      sheet: makeCountedSheet(),
    }))
    renderCountedParts(makePagesData([...makeBrazilianVideos(), ...unknown]))

    for (const id of ['temas', 'comunicacao', 'formatos']) {
      expect(within(getPart(id)).getByText(warning)).toHaveClass('italic', 'text-attention')
    }
    expect(getRow('Temas nos anúncios e vídeos anotados', 'action items')).toHaveTextContent('5 de 12')
  })
})

describe('TikTok content chapter, ads list', () => {
  const ADS_TITLE = 'Anúncios da categoria'

  it('shows only the ads in a round with saved pages, 5 first and the sixth on request', async () => {
    const ads = Array.from({ length: 6 }, (_, index) => makeTiktokAd({ opening: `ad number ${index + 1}` }))
    const roundData = makeTiktokRoundData(makePagesData(makeBrazilianVideos(), ads))
    renderTiktokRound(<AdsVideosSection data={roundData} />, { data: roundData })

    expect(screen.getByRole('heading', { level: 3, name: 'Anúncios' })).toBeInTheDocument()
    expect(screen.getByText('abra a linha para ver a ficha inteira')).toBeInTheDocument()
    expect(screen.queryByText('Vídeos de criador')).not.toBeInTheDocument()
    expect(screen.queryByText(/anúncios, vídeos e números/)).not.toBeInTheDocument()
    const table = screen.getByRole('table', { name: ADS_TITLE })
    expect(table).toHaveTextContent('ad number 5')
    expect(table).not.toHaveTextContent('ad number 6')
    await userEvent.click(screen.getByRole('button', { name: 'ver mais 1' }))
    expect(table).toHaveTextContent('ad number 6')
  })

  it('keeps the creator videos in an old round, without the inside videos part nor the warning', () => {
    const base = makeTiktokRoundData()
    renderTiktokRound(<ContentSection />, {
      data: {
        scriptVersion: undefined,
        tiktokPages: undefined,
        creators: { ...base.creators, fromTool: [makeTiktokCreator()] },
      },
    })

    expect(screen.getByRole('heading', { level: 3, name: 'Anúncios e vídeos' })).toBeInTheDocument()
    expect(screen.getByRole('table', { name: 'Vídeos de criador' })).toBeInTheDocument()
    expect(document.getElementById('conteudo-por-dentro')).not.toBeInTheDocument()
    expect(screen.queryByText(/país não confirmado e fica/)).not.toBeInTheDocument()
  })
})
