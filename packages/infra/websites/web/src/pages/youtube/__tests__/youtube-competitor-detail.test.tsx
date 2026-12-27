import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import type { YoutubeOfficialVideo, YoutubeResearch, YoutubeStatement } from '@/api/models/youtube-research'
import { STUDY_RESEARCH } from '@/pages/youtube/__tests__/utils/chapters-fixture'
import { CompetitorDetail } from '@/pages/youtube/components/competitor/competitor-detail'

function openCompetitor(name: string, overrides: Partial<YoutubeResearch> = {}) {
  const research = { ...STUDY_RESEARCH, ...overrides }
  const competitor = research.competitors.find((candidate) => candidate.name === name)!
  render(<CompetitorDetail competitor={competitor} research={research} />)
}

function findSection(title: string) {
  return within(screen.getByRole('heading', { name: title }).closest('section')!)
}

function buildVideo(position: number): YoutubeOfficialVideo {
  return {
    id: `official-${position}`,
    title: `Vídeo ${position}`,
    views: 1000 - position,
    durationSeconds: null,
    publishedAt: null,
    timesChannelMedian: null,
    isOutlier: false,
    likesPerThousandViews: null,
  }
}

function buildStatement(position: number): YoutubeStatement {
  return { ...STUDY_RESEARCH.statements[0]!, text: `Fala ${position}` }
}

describe('pesquisa avançada do YouTube: detalhe do concorrente', () => {
  it('mostra os números do canal, o vídeo com link e avisa que a leitura é parcial', () => {
    openCompetitor('Fathom')

    const numbers = findSection('Números do canal')
    expect(numbers.getByText('141')).toBeInTheDocument()
    expect(numbers.getByText('Mediana de visualizações')).toBeInTheDocument()
    expect(numbers.getByText('Visualizações do maior vídeo')).toBeInTheDocument()
    expect(numbers.getByText('Leitura parcial: 22 de 215 vídeos do canal lidos.')).toBeInTheDocument()

    const everyday = findSection('Demais vídeos do canal')
    expect(everyday.getByRole('link', { name: 'Fathom and HubSpot webinar' })).toHaveAttribute(
      'href',
      'https://www.youtube.com/watch?v=official-1',
    )
  })

  it('mostra quem citou a marca, com canal, tom e veredito', () => {
    openCompetitor('Fathom')

    const mentions = findSection('Vídeos de outros canais que citam a marca')
    expect(mentions.getByRole('link', { name: 'Como gravar o Google Meet' })).toBeInTheDocument()
    expect(mentions.getByRole('link', { name: 'Canal de tutoriais' })).toHaveAttribute(
      'href',
      'https://www.youtube.com/channel/channel-1',
    )
    expect(mentions.getByText('Recomenda pelo plano grátis.')).toBeInTheDocument()
    expect(mentions.getByText('link de afiliado')).toBeInTheDocument()
  })

  it('separa as falas por tipo e abre a lista inteira em "ver todas"', async () => {
    openCompetitor('Fathom', { statements: [1, 2, 3].map(buildStatement) })

    const statements = findSection('Falas sobre a marca')
    expect(statements.queryByText('Fala 3')).not.toBeInTheDocument()
    await userEvent.click(statements.getByRole('button', { name: 'ver todas (3)' }))

    const dialog = within(screen.getByRole('dialog', { name: 'Falas sobre Fathom: Elogio' }))
    expect(dialog.getByText('Fala 3')).toBeInTheDocument()
  })

  it('abre a lista inteira de vídeos quando passam de cinco', async () => {
    const fathom = STUDY_RESEARCH.competitors[0]!
    openCompetitor('Fathom', { competitors: [{ ...fathom, videos: [1, 2, 3, 4, 5, 6].map(buildVideo) }] })

    const everyday = findSection('Demais vídeos do canal')
    expect(everyday.queryByRole('link', { name: 'Vídeo 6' })).not.toBeInTheDocument()
    await userEvent.click(everyday.getByRole('button', { name: 'ver todos (6)' }))

    const dialog = within(screen.getByRole('dialog', { name: 'Demais vídeos do canal: Fathom' }))
    expect(dialog.getByRole('link', { name: 'Vídeo 6' })).toBeInTheDocument()
  })

  it('diz "não medido" no que falta e avisa as listas vazias', () => {
    openCompetitor('Otter.ai')

    const numbers = findSection('Números do canal')
    expect(numbers.getAllByText('não medido')).toHaveLength(5)

    const outliers = findSection('Vídeos que renderam acima do normal')
    expect(outliers.getByText('Nenhum vídeo acima do normal entre os lidos.')).toBeInTheDocument()
    const mentions = findSection('Vídeos de outros canais que citam a marca')
    expect(mentions.getByText('Nenhum vídeo da amostra cita esta marca.')).toBeInTheDocument()
    const comments = findSection('Comentários sobre a marca')
    expect(comments.getByText(/Nenhum comentário coletado sobre esta marca/)).toBeInTheDocument()
  })

  it('mostra mês e ano na data aproximada e não repete marca e tipo em cada fala', () => {
    openCompetitor('Fathom', { statements: [{ ...buildStatement(1), topic: 'plano grátis' }] })

    const everyday = findSection('Demais vídeos do canal')
    expect(everyday.getByRole('cell', { name: '09/2026' })).toBeInTheDocument()
    const statements = findSection('Falas sobre a marca')
    expect(statements.getByText(/^plano grátis · /)).toBeInTheDocument()
  })

})
