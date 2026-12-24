import { within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { API_ROUTES } from '@/api/routes'
import { findOverviewSection } from '@/pages/youtube/__tests__/utils/find-overview-section'
import { ADVANCED_PATH, renderYoutubePage } from '@/pages/youtube/__tests__/utils/render-youtube-page'
import { YOUTUBE_RESEARCH } from '@/pages/youtube/__tests__/utils/youtube-research-fixture'

const RESEARCH_ROUTE = `GET ${API_ROUTES.youtube.research('p1')}`
const TITLE = 'Criadores para abordar'

describe('pesquisa avançada do YouTube: criadores para abordar', () => {
  it('mostra o criador, o vídeo que prova o encaixe e o cuidado, com links', async () => {
    renderYoutubePage(ADVANCED_PATH)

    const section = within(await findOverviewSection(TITLE))

    expect(section.getByRole('link', { name: 'Canal de tutoriais' })).toHaveAttribute(
      'href',
      'https://www.youtube.com/channel/channel-1',
    )
    expect(section.getByRole('link', { name: 'Tutorial de gravação' })).toHaveAttribute(
      'href',
      'https://www.youtube.com/watch?v=third-1',
    )
    expect(section.getByText('12.000 visualizações')).toBeInTheDocument()
    expect(section.getByText('Tem link de afiliado.')).toBeInTheDocument()
  })

  it('não troca o que falta por zero', async () => {
    renderYoutubePage(ADVANCED_PATH)

    const section = within(await findOverviewSection(TITLE))

    expect(section.getByText('não conferido')).toBeInTheDocument()
    expect(section.getByText('não medido')).toBeInTheDocument()
    expect(section.getByText('encaixe não avaliado')).toBeInTheDocument()
  })

  it('separa a etapa em inglês, mesmo sem o motivo', async () => {
    const [entry] = YOUTUBE_RESEARCH.outreach
    renderYoutubePage(ADVANCED_PATH, {
      [RESEARCH_ROUTE]: {
        body: { ...YOUTUBE_RESEARCH, outreach: [entry, { ...entry, order: 2, stage: 'english', reason: null }] },
      },
    })

    const section = within(await findOverviewSection(TITLE))

    expect(section.getByRole('heading', { name: 'Brasil' })).toBeInTheDocument()
    expect(section.getByRole('heading', { name: 'Em inglês, para uma segunda etapa' })).toBeInTheDocument()
    expect(section.getByText('2 nomes', { exact: false })).toBeInTheDocument()
    expect(section.getAllByText('Ensina o público certo.')).toHaveLength(1)
  })

  it('avisa quando não há criador para abordar', async () => {
    renderYoutubePage(ADVANCED_PATH, { [RESEARCH_ROUTE]: { body: { ...YOUTUBE_RESEARCH, outreach: [] } } })

    const section = within(await findOverviewSection(TITLE))

    expect(section.getByText('Nenhum criador para abordar.')).toBeInTheDocument()
    expect(section.queryByRole('table')).not.toBeInTheDocument()
  })

  it('explica como abordar, com maiúscula no começo de cada passo', async () => {
    const note = { title: 'Pergunte sobre exclusividade', body: [{ text: 'e sobre os links que já mantêm.', url: null }] }
    renderYoutubePage(ADVANCED_PATH, {
      [RESEARCH_ROUTE]: {
        body: { ...YOUTUBE_RESEARCH, notes: { ...YOUTUBE_RESEARCH.notes, creatorSteps: [note] } },
      },
    })

    const section = within(await findOverviewSection(TITLE))

    expect(section.getByRole('heading', { name: 'Como abordar' })).toBeInTheDocument()
    expect(section.getByText('E sobre os links que já mantêm.')).toBeInTheDocument()
  })
})
