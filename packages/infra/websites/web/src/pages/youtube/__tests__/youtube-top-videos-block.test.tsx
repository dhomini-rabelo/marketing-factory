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
  it('separa os vídeos fora da curva dos demais, sempre com link e quanto foi lido do canal', async () => {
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

  it('mostra cinco por canal e a lista inteira em "ver todos"', async () => {
    renderYoutubePage(ADVANCED_PATH, withOutliers(7))

    const [outliers] = await findCards('Fathom')
    expect(outliers.queryByRole('link', { name: 'Anúncio 6' })).not.toBeInTheDocument()
    await userEvent.click(outliers.getByRole('button', { name: 'ver todos (7)' }))

    const dialog = within(screen.getByRole('dialog', { name: 'Vídeos fora da curva de Fathom' }))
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

    expect(outliers.getByText('Nenhum vídeo fora da curva entre os lidos.')).toBeInTheDocument()
    expect(everyday.getByText('Nenhum outro vídeo coletado neste canal.')).toBeInTheDocument()
  })
})
