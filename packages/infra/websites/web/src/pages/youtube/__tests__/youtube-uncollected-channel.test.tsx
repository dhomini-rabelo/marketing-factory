import { render, screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import type { YoutubeCompetitor } from '@/api/models/youtube-research'
import { STUDY_RESEARCH } from '@/pages/youtube/__tests__/utils/chapters-fixture'
import { FORNO_DA_VILA, PAO_TRIGAL } from '@/pages/youtube/__tests__/utils/youtube-research-fixture'
import { NumbersFrame } from '@/pages/youtube/components/chapters/competitors/numbers-frame'
import { OfficialVideoGroup } from '@/pages/youtube/components/chapters/content/official-video-group'
import { CompetitorDetail } from '@/pages/youtube/components/competitor/competitor-detail'
import { CHANNEL_COLUMNS } from '@/pages/youtube/utils/youtube-columns'

const UNCOLLECTED: YoutubeCompetitor = {
  ...FORNO_DA_VILA,
  name: 'Moinho Novo',
  channelUrl: 'https://www.youtube.com/@moinho-novo',
  videosListed: null,
  videosLast30Days: null,
  videosLast90Days: null,
  videosLast365Days: null,
}

function findSection(title: string) {
  return within(screen.getByRole('heading', { name: title }).closest('section')!)
}

function findCard(group: string, name: string) {
  const cards = screen.getByRole('group', { name: group })
  return within(cards.querySelector<HTMLElement>(`[data-competitor="${name}"]`)!)
}

describe('pesquisa avançada do YouTube: canal de concorrente não coletado', () => {
  it('mostra os números do canal como não medidos, sem zero e sem aviso de leitura parcial', () => {
    render(<CompetitorDetail competitor={UNCOLLECTED} research={{ ...STUDY_RESEARCH, competitors: [UNCOLLECTED] }} />)

    const numbers = findSection('Números do canal')
    for (const label of ['Vídeos lidos', 'Últimos 30 dias', 'Últimos 90 dias', 'Últimos 365 dias']) {
      const stat = numbers.getByText(label).closest<HTMLElement>('[data-numero]')!
      expect(within(stat).getByText('não medido')).toBeInTheDocument()
    }
    expect(numbers.queryByText('0')).not.toBeInTheDocument()
    expect(numbers.queryByText(/Leitura parcial/)).not.toBeInTheDocument()
    expect(numbers.getByText('Canal não coletado: a coleta não leu os vídeos deste canal.')).toBeInTheDocument()

    for (const title of ['Vídeos que renderam acima do normal', 'Demais vídeos do canal']) {
      const videos = findSection(title)
      expect(videos.getByText('Canal não coletado: não há vídeos lidos dele.')).toBeInTheDocument()
      expect(videos.getByText(/^canal não coletado · /)).toBeInTheDocument()
    }
  })

  it('não conta zero vídeo acima do normal no quadro de conteúdo dos canais', () => {
    render(<OfficialVideoGroup group="outliers" competitors={[PAO_TRIGAL, UNCOLLECTED]} />)

    const card = findCard('Acima do normal', 'Moinho Novo')
    expect(card.getByText('não medido')).toBeInTheDocument()
    expect(card.getByText('canal não coletado')).toBeInTheDocument()
    expect(card.queryByText('0')).not.toBeInTheDocument()
    expect(findCard('Acima do normal', 'Pão Trigal').getByText('22 de 215 vídeos do canal lidos')).toBeInTheDocument()
  })

  it('compara o canal não coletado com os outros na tabela, sem valor para ele', () => {
    render(<NumbersFrame title="Canais" subtitle="Números" competitors={[PAO_TRIGAL, UNCOLLECTED]} columns={CHANNEL_COLUMNS} />)

    const frame = within(screen.getByRole('region', { name: 'Canais' }))
    expect(frame.getByText('22 lidos')).toBeInTheDocument()
    expect(frame.queryByText('0 lidos')).not.toBeInTheDocument()
    expect(frame.queryByText('0')).not.toBeInTheDocument()
    expect(frame.getAllByText('não medido')).toHaveLength(CHANNEL_COLUMNS.length)
  })
})
