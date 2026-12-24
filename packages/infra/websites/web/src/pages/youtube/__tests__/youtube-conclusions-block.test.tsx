import { within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { API_ROUTES } from '@/api/routes'
import { findOverviewSection } from '@/pages/youtube/__tests__/utils/find-overview-section'
import { ADVANCED_PATH, renderYoutubePage } from '@/pages/youtube/__tests__/utils/render-youtube-page'
import { YOUTUBE_RESEARCH } from '@/pages/youtube/__tests__/utils/youtube-research-fixture'

const RESEARCH_ROUTE = `GET ${API_ROUTES.youtube.research('p1')}`

describe('pesquisa avançada do YouTube: conclusões', () => {
  it('mostra a sugestão, o principal e as conclusões com o tamanho da amostra', async () => {
    renderYoutubePage(ADVANCED_PATH)

    const section = within(await findOverviewSection('Conclusões'))

    expect(section.getByText('Comece com três vídeos em português.')).toBeInTheDocument()
    expect(section.getByText('O melhor espaço está em português')).toBeInTheDocument()
    expect(section.getByText('Os canais são pequenos')).toBeInTheDocument()
    expect(section.getByText(/376 vídeos sobre o assunto, achados em 71 buscas/)).toBeInTheDocument()
  })

  it('transforma o trecho com endereço em link', async () => {
    renderYoutubePage(ADVANCED_PATH, {
      [RESEARCH_ROUTE]: {
        body: {
          ...YOUTUBE_RESEARCH,
          conclusions: [{ title: null, body: [{ text: 'um da Fireflies', url: 'https://youtu.be/a' }] }],
        },
      },
    })

    const section = within(await findOverviewSection('Conclusões'))

    expect(section.getByRole('link', { name: 'Um da Fireflies' })).toHaveAttribute('href', 'https://youtu.be/a')
  })

  it('avisa quando a pesquisa não registrou conclusões', async () => {
    renderYoutubePage(ADVANCED_PATH, {
      [RESEARCH_ROUTE]: { body: { ...YOUTUBE_RESEARCH, lead: [], conclusions: [] } },
    })

    const section = within(await findOverviewSection('Conclusões'))

    expect(section.getByText('A pesquisa não registrou conclusões.')).toBeInTheDocument()
  })
})
