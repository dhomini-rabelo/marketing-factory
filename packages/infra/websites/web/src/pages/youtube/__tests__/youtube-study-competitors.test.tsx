import type { YoutubeResearch } from '@/api/models/youtube-research'
import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { STUDY_RESEARCH, YOUTUBE_CHAPTERS } from '@/pages/youtube/__tests__/utils/chapters-fixture'
import { CompetitorsChapter } from '@/pages/youtube/components/chapters/competitors/competitors-chapter'

const PART_TITLES = [
  'Números no YouTube',
  'Cada concorrente em detalhe',
  'O que dizem das marcas',
  'Comentários',
  'O que contam do próprio canal',
]

function renderChapter(research: YoutubeResearch = STUDY_RESEARCH) {
  render(<CompetitorsChapter research={research} />)
  return userEvent.setup()
}

function findRow(table: string, name: RegExp) {
  return within(screen.getByRole('region', { name: table })).getByRole('row', { name })
}

describe('pesquisa avançada do YouTube: capítulo Concorrentes', () => {
  it('mostra as partes na ordem', () => {
    renderChapter()

    expect(screen.getAllByRole('heading', { level: 3 }).map((heading) => heading.textContent)).toEqual(PART_TITLES)
  })

  it('mostra os números dos canais e não repete o que é geral do mercado', () => {
    renderChapter()

    expect(findRow('Canal oficial', /Fathom/)).toHaveTextContent('215')
    expect(findRow('Vídeos de terceiros que citam a marca', /Fathom/)).toHaveTextContent('61')
    expect(screen.queryByRole('region', { name: 'Posição de cada um' })).not.toBeInTheDocument()
    expect(screen.queryByRole('group', { name: 'Mapa de promessas' })).not.toBeInTheDocument()
    expect(document.getElementById('concorrentes-criticas')).not.toBeInTheDocument()
  })

  it('abre a lista completa de falas', async () => {
    const user = renderChapter()

    await user.click(screen.getByRole('button', { name: 'ver todas as 1 falas' }))

    const dialog = within(screen.getByRole('dialog', { name: 'Todas as falas' }))
    expect(dialog.getByText('O plano grátis resolve para quem começa.')).toBeInTheDocument()
  })

  it('abre um concorrente por vez e mostra só os dados dele', async () => {
    const user = renderChapter()
    const video = { name: 'Fathom and HubSpot webinar' }
    expect(screen.queryByRole('link', video)).not.toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: /^Fathom.*abrir$/ }))

    const fathom = within(screen.getByRole('region', { name: 'Detalhe de Fathom' }))
    expect(fathom.getByRole('link', video)).toBeInTheDocument()
    expect(fathom.getByRole('heading', { level: 5, name: 'Números do canal' })).toBeInTheDocument()
    expect(fathom.queryByRole('button', { name: 'voltar à visão geral' })).not.toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: /^Otter\.ai.*abrir$/ }))

    expect(screen.queryByRole('region', { name: 'Detalhe de Fathom' })).not.toBeInTheDocument()
    expect(screen.queryByRole('link', video)).not.toBeInTheDocument()
    const otter = within(screen.getByRole('region', { name: 'Detalhe de Otter.ai' }))
    expect(otter.getByText('Nenhum vídeo da amostra cita esta marca.')).toBeInTheDocument()
  })

  it('mostra texto simples nas listas vazias', () => {
    const competitors = { ...YOUTUBE_CHAPTERS.competitors, ownChannelUse: [] }
    renderChapter({ ...STUDY_RESEARCH, competitors: [], statements: [], chapters: { ...YOUTUBE_CHAPTERS, competitors } })

    expect(screen.getByText('Nenhum concorrente na pesquisa.')).toBeInTheDocument()
    expect(screen.getByText('Nenhuma fala sobre as marcas na pesquisa.')).toBeInTheDocument()
  })
})
