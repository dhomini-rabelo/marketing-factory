import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import type { YoutubeResearch } from '@/api/models/youtube-research'
import { API_ROUTES } from '@/api/routes'
import { findOverviewSection } from '@/pages/youtube/__tests__/utils/find-overview-section'
import { ADVANCED_PATH, renderYoutubePage } from '@/pages/youtube/__tests__/utils/render-youtube-page'
import { YOUTUBE_RESEARCH } from '@/pages/youtube/__tests__/utils/youtube-research-fixture'

const TITLE = 'Quem faz vídeo'
const [CREATOR] = YOUTUBE_RESEARCH.creators
const [VIDEO] = YOUTUBE_RESEARCH.videos

function withResearch(overrides: Partial<YoutubeResearch>) {
  return { [`GET ${API_ROUTES.youtube.research('p1')}`]: { body: { ...YOUTUBE_RESEARCH, ...overrides } } }
}

function buildCreators(count: number) {
  return Array.from({ length: count }, (_, index) => ({
    ...CREATOR,
    channelId: `channel-${index + 1}`,
    name: `Criador ${index + 1}`,
  }))
}

describe('pesquisa avançada do YouTube: quem faz vídeo', () => {
  it('conta os canais por inscritos e tipo, com a ressalva junto', async () => {
    renderYoutubePage(
      ADVANCED_PATH,
      withResearch({ creators: [CREATOR, { ...CREATOR, channelId: 'channel-2', subscribers: 500, type: 'education', fit: 3 }] }),
    )

    const section = await findOverviewSection(TITLE)
    const subscribers = within(section.querySelector<HTMLElement>('[data-counts="Inscritos"]')!)

    expect(subscribers.getByText('1 de 2 canais sem inscritos conferidos')).toBeInTheDocument()
    expect(subscribers.getByRole('row', { name: 'Até 999 1 1' })).toBeInTheDocument()
    expect(subscribers.getByRole('row', { name: 'Não conferido 1 1' })).toBeInTheDocument()
    expect(within(section).getByRole('row', { name: 'Educação 1 1' })).toBeInTheDocument()
    expect(within(section).getByRole('row', { name: 'encaixe muito bom 1 1' })).toBeInTheDocument()
  })

  it('mostra os primeiros nomes e a lista inteira em "ver todos"', async () => {
    renderYoutubePage(ADVANCED_PATH, withResearch({ creators: buildCreators(11) }))

    const section = within(await findOverviewSection(TITLE))
    expect(section.queryByRole('link', { name: 'Criador 10' })).not.toBeInTheDocument()
    await userEvent.click(section.getByRole('button', { name: 'ver todos (11)' }))

    const dialog = within(screen.getByRole('dialog', { name: 'Todos os 11 criadores' }))
    expect(dialog.getAllByRole('link')).toHaveLength(11)
    expect(dialog.getAllByText('inscritos: não conferido')).toHaveLength(11)
    expect(dialog.getAllByText('país não informado')).toHaveLength(11)
  })

  it('lista a publicidade declarada por marca, com link para o vídeo', async () => {
    renderYoutubePage(
      ADVANCED_PATH,
      withResearch({
        videos: [{ ...VIDEO, commercialSignal: 'sponsored' }],
        notes: {
          ...YOUTUBE_RESEARCH.notes,
          sponsorship: [{ title: null, body: [{ text: 'A tabela mostra 12.', url: null }] }],
        },
      }),
    )

    const section = within(await findOverviewSection(TITLE))

    expect(section.getByText('Publicidade declarada em 1 vídeo, por marca')).toBeInTheDocument()
    expect(section.getByRole('link', { name: VIDEO.title })).toHaveAttribute(
      'href',
      'https://www.youtube.com/watch?v=third-1',
    )
    expect(section.queryByText('A tabela mostra 12.')).not.toBeInTheDocument()
  })

  it('avisa quando não há criador nem publicidade', async () => {
    renderYoutubePage(ADVANCED_PATH, withResearch({ creators: [] }))

    const section = within(await findOverviewSection(TITLE))

    expect(section.getByText('Nenhum criador na amostra.')).toBeInTheDocument()
    expect(section.getByText('Nenhum vídeo com publicidade declarada na amostra.')).toBeInTheDocument()
  })
})
