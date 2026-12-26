import type { YoutubeResearch } from '@/api/models/youtube-research'
import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { STUDY_RESEARCH, YOUTUBE_CHAPTERS } from '@/pages/youtube/__tests__/utils/chapters-fixture'
import { CompetitorsChapter } from '@/pages/youtube/components/chapters/competitors/competitors-chapter'

const PART_TITLES = [
  'Posição de cada um',
  'Mapa de promessas',
  'Números no YouTube',
  'Cada concorrente em detalhe',
  'No Brasil',
  'Críticas que se repetem',
  'Comentários',
  'O que contam do próprio canal',
  'Marcas fora dos seis',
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

  it('mostra a posição de cada marca e abre as evidências com link', async () => {
    const user = renderChapter()
    const row = findRow('Posição de cada um', /Fathom/)
    expect(within(row).getByText('Fathom promete ata pronta')).toBeInTheDocument()

    await user.click(within(row).getByRole('button', { name: 'detalhe', expanded: false }))

    expect(within(row).getByRole('button', { name: 'detalhe' })).toHaveAttribute('aria-expanded', 'true')

    const table = within(screen.getByRole('region', { name: 'Posição de cada um' }))
    expect(table.getByText('Fathom se diferencia pela integração')).toBeInTheDocument()
    expect(table.getAllByRole('link')[0]).toHaveAttribute('href')
  })

  it('mostra presença no Brasil, outras marcas e números vindos do documento', () => {
    renderChapter()

    expect(findRow('No Brasil', /Otter\.ai/)).toHaveTextContent('Otter.ai tem site em português')
    expect(findRow('Marcas fora dos seis', /MeetGeek/)).toHaveTextContent('aparece em comparativos')
    expect(findRow('Canal oficial', /Fathom/)).toHaveTextContent('215')
    expect(findRow('Vídeos de terceiros que citam a marca', /Fathom/)).toHaveTextContent('61')
  })

  it('agrupa as promessas por quantas marcas prometem e abre a fonte de cada uma', async () => {
    const user = renderChapter()
    const map = within(screen.getByRole('group', { name: 'Mapa de promessas' }))
    const everyBrand = within(map.getByRole('region', { name: 'Todas prometem' }))

    expect(everyBrand.getByText('Ata pronta ao fim da chamada')).toBeInTheDocument()
    expect(everyBrand.getByText('Fathom, Otter.ai')).toBeInTheDocument()
    expect(map.getAllByRole('region')).toHaveLength(1)
    expect(everyBrand.getByText('Panorama de reuniões')).not.toBeVisible()

    await user.click(everyBrand.getByText('fonte'))

    expect(everyBrand.getByRole('link', { name: 'Panorama de reuniões' })).toBeVisible()
    expect(everyBrand.getByRole('link', { name: 'Panorama de reuniões' })).toHaveAttribute('href', 'https://example.com/panorama')
  })

  it('mostra cinco promessas por card e as demais a pedido, sem criar grupo vazio', async () => {
    const promises = Array.from({ length: 7 }, (_, position) => ({
      id: `promessa-${position + 1}`,
      promise: `Promessa ${position + 1}`,
      reach: 'one' as const,
      brands: ['Fathom'],
      evidences: [],
    }))
    const competitors = { ...YOUTUBE_CHAPTERS.competitors, promises }
    const user = renderChapter({ ...STUDY_RESEARCH, chapters: { ...YOUTUBE_CHAPTERS, competitors } })
    const map = within(screen.getByRole('group', { name: 'Mapa de promessas' }))
    const oneBrand = within(map.getByRole('region', { name: 'Só uma promete' }))

    expect(map.getAllByRole('region')).toHaveLength(1)
    expect(oneBrand.getAllByRole('listitem')).toHaveLength(5)

    await user.click(oneBrand.getByRole('button', { name: 'ver mais 2' }))

    expect(oneBrand.getAllByRole('listitem')).toHaveLength(7)
    expect(oneBrand.getByText('Promessa 7')).toBeInTheDocument()
  })

  it('separa as críticas do Brasil e do exterior em suas colunas', () => {
    renderChapter()
    const part = within(document.getElementById('concorrentes-criticas')!)

    const brazil = within(part.getByRole('group', { name: 'Brasil' }))
    expect(brazil.getByText('O robô na sala constrange')).toBeInTheDocument()
    expect(brazil.queryByText('A cobrança surpreende')).not.toBeInTheDocument()
    expect(within(part.getByRole('group', { name: 'Exterior' })).getByText('A cobrança surpreende')).toBeInTheDocument()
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
    const competitors = { ...YOUTUBE_CHAPTERS.competitors, profiles: [], promises: [], brazil: [], criticisms: [], ownChannelUse: [], otherBrands: [] }
    renderChapter({ ...STUDY_RESEARCH, competitors: [], statements: [], chapters: { ...YOUTUBE_CHAPTERS, competitors } })

    expect(screen.getByText('Posição de cada um: não achado nas páginas abertas')).toBeInTheDocument()
    expect(screen.getByText('Marcas fora dos seis: não achado nas páginas abertas')).toBeInTheDocument()
    expect(screen.getByText('Nenhum concorrente na pesquisa.')).toBeInTheDocument()
    expect(screen.getByText('Nenhuma fala sobre as marcas na pesquisa.')).toBeInTheDocument()
  })
})
