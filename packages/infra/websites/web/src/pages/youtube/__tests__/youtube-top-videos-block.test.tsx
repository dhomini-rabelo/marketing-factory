import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import type { YoutubeOfficialVideo } from '@/api/models/youtube-research'
import { API_ROUTES } from '@/api/routes'
import { findOverviewSection } from '@/pages/youtube/__tests__/utils/find-overview-section'
import { ADVANCED_PATH, renderYoutubePage } from '@/pages/youtube/__tests__/utils/render-youtube-page'
import { FATHOM, OTTER, YOUTUBE_RESEARCH } from '@/pages/youtube/__tests__/utils/youtube-research-fixture'

const TITLE = 'Vídeos dos concorrentes que renderam'

function buildOutlier(position: number): YoutubeOfficialVideo {
  return {
    id: `outlier-${position}`,
    title: `Anúncio ${position}`,
    views: 1000000 - position,
    durationSeconds: null,
    publishedAt: null,
    timesChannelMedian: null,
    isOutlier: true,
    likesPerThousandViews: null,
  }
}

function withOutliers(count: number) {
  const videos = Array.from({ length: count }, (_, index) => buildOutlier(index + 1))
  return {
    [`GET ${API_ROUTES.youtube.research('p1')}`]: {
      body: { ...YOUTUBE_RESEARCH, competitors: [{ ...FATHOM, videos: [...videos, ...FATHOM.videos] }, OTTER] },
    },
  }
}

async function findCards(name: string) {
  const section = await findOverviewSection(TITLE)
  return Array.from(section.querySelectorAll<HTMLElement>(`[data-competitor="${name}"]`)).map((card) => within(card))
}

describe('pesquisa avançada do YouTube: vídeos dos concorrentes', () => {
  it('separa os vídeos acima do normal dos demais, sempre com link e quanto foi lido do canal', async () => {
    renderYoutubePage(ADVANCED_PATH, withOutliers(1))

    const [outliers, everyday] = await findCards('Fathom')

    expect(outliers.getByRole('link', { name: 'Anúncio 1' })).toHaveAttribute(
      'href',
      'https://www.youtube.com/watch?v=outlier-1',
    )
    expect(outliers.queryByRole('link', { name: 'Fathom and HubSpot webinar' })).not.toBeInTheDocument()
    expect(everyday.getByRole('link', { name: 'Fathom and HubSpot webinar' })).toBeInTheDocument()
    expect(everyday.getByText('22 de 215 vídeos do canal lidos')).toBeInTheDocument()
  })

  it('mostra três por canal e a lista inteira em "ver todos"', async () => {
    renderYoutubePage(ADVANCED_PATH, withOutliers(7))

    const [outliers] = await findCards('Fathom')
    expect(outliers.queryByRole('link', { name: 'Anúncio 4' })).not.toBeInTheDocument()
    await userEvent.click(outliers.getByRole('button', { name: 'ver todos (7)' }))

    const dialog = within(screen.getByRole('dialog', { name: 'Vídeos acima do normal de Fathom' }))
    expect(dialog.getAllByRole('link')).toHaveLength(7)
  })

  it('diz "não medido" no que a coleta não trouxe, sem virar zero', async () => {
    renderYoutubePage(ADVANCED_PATH, withOutliers(1))

    const [outliers] = await findCards('Fathom')
    const [, otterEveryday] = await findCards('Otter.ai')

    expect(outliers.getByText('curtidas: não medido')).toBeInTheDocument()
    expect(outliers.getByText('data: não medido')).toBeInTheDocument()
    expect(otterEveryday.getByText('não medido')).toBeInTheDocument()
    expect(otterEveryday.getByText('22 vídeos lidos, total do canal não informado')).toBeInTheDocument()
  })

  it('avisa quando o canal não tem vídeo em um grupo', async () => {
    renderYoutubePage(ADVANCED_PATH)

    const [outliers, everyday] = await findCards('Otter.ai')

    expect(outliers.getByText('Nenhum vídeo acima do normal entre os lidos.')).toBeInTheDocument()
    expect(everyday.getByText('Nenhum outro vídeo coletado neste canal.')).toBeInTheDocument()
  })

  it('deixa as notas por marca para o detalhe do concorrente', async () => {
    const note = (text: string, title: string | null = null) => ({ title, body: [{ text, url: null }] })
    const outliers = [note('Separei os vídeos.'), note('o anúncio tem 27 segundos.', 'Fathom')]
    const everyday = [note('Exemplos que ficaram fora:'), note('Otter: notas ao vivo, 36 mil.'), note('tl;dv publica mais.')]
    renderYoutubePage(ADVANCED_PATH, {
      [`GET ${API_ROUTES.youtube.research('p1')}`]: {
        body: { ...YOUTUBE_RESEARCH, notes: { ...YOUTUBE_RESEARCH.notes, outliers, everyday } },
      },
    })

    const section = within(await findOverviewSection(TITLE))

    expect(section.getByText('Separei os vídeos.')).toBeInTheDocument()
    expect(section.getByText('tl;dv publica mais.')).toBeInTheDocument()
    expect(section.queryByText('O anúncio tem 27 segundos.')).not.toBeInTheDocument()
    expect(section.queryByText('Exemplos que ficaram fora:')).not.toBeInTheDocument()
    expect(section.queryByText(/notas ao vivo/)).not.toBeInTheDocument()
  })

  it('mostra a data aproximada só com mês e ano', async () => {
    renderYoutubePage(ADVANCED_PATH)

    const [, everyday] = await findCards('Fathom')

    expect(everyday.getByText(/por volta de 09\/2026/)).toBeInTheDocument()
  })
})
