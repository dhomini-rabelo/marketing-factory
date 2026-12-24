import type { YoutubeResearch } from '@/api/models/youtube-research'
import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { STUDY_RESEARCH, YOUTUBE_CHAPTERS } from '@/pages/youtube/__tests__/utils/chapters-fixture'
import { CustomersChapter } from '@/pages/youtube/components/chapters/customers/customers-chapter'

const EMPTY_RESEARCH: YoutubeResearch = {
  ...STUDY_RESEARCH,
  comments: [],
  chapters: {
    ...YOUTUBE_CHAPTERS,
    customers: {
      ...YOUTUBE_CHAPTERS.customers,
      situations: [],
      goals: [],
      barriers: [],
      praises: [],
      stages: [],
      questions: [],
      vocabulary: [],
    },
  },
}

function findColumns(name: string) {
  return screen.getAllByRole('group', { name })
}

describe('YouTube customers chapter', () => {
  it('shows the seven parts in order', () => {
    render(<CustomersChapter research={STUDY_RESEARCH} />)

    expect(screen.getAllByRole('heading', { level: 3 }).map((heading) => heading.textContent)).toEqual([
      'Quem é',
      'O que quer resolver',
      'O que trava ou faz trocar',
      'O que elogia',
      'Etapa da escolha',
      'Com que palavras',
      'Perguntas sem resposta',
    ])
  })

  it('keeps Brazil and abroad findings and expressions in their own columns', () => {
    render(<CustomersChapter research={STUDY_RESEARCH} />)

    expect(findColumns('Brasil')[0]).toHaveTextContent('Vendedor com muitas chamadas no Brasil')
    expect(findColumns('Exterior')[0]).toHaveTextContent('Vendedor com muitas chamadas no exterior')
    expect(findColumns('Brasil')[5]).toHaveTextContent('ata automática')
    expect(findColumns('Brasil')[5]).toHaveTextContent('Revela: espera o documento pronto')
    expect(findColumns('Exterior')[5]).toHaveTextContent('note taker')
  })

  it('opens the evidence of an expression with its link', async () => {
    render(<CustomersChapter research={STUDY_RESEARCH} />)
    const column = findColumns('Brasil')[5]!

    await userEvent.click(within(column).getByText('ata automática'))

    expect(within(column).getByRole('group')).toHaveAttribute('open')
    expect(within(column).getByRole('link')).toHaveAttribute('href', 'https://example.com/panorama')
  })

  it('shows the comments read with their topics and opens the complete list', async () => {
    const [comment] = STUDY_RESEARCH.comments
    const comments = [comment!, { ...comment!, kind: 'praise' as const, summary: 'elogia o resumo', quote: null }]
    render(<CustomersChapter research={{ ...STUDY_RESEARCH, comments }} />)

    expect(screen.getByRole('region', { name: 'Perguntas por assunto' })).toHaveTextContent('celular')
    expect(screen.queryByText('elogia o resumo')).not.toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'ver todos os comentários (2)' }))

    const dialog = screen.getByRole('dialog')
    expect(within(dialog).getByText('elogia o resumo')).toBeInTheDocument()
    expect(within(dialog).getAllByRole('link', { name: 'Como gravar o Google Meet' })[0]).toHaveAttribute(
      'href',
      expect.stringContaining('third-1'),
    )
  })

  it('writes a plain text for each empty list', () => {
    render(<CustomersChapter research={EMPTY_RESEARCH} />)

    expect(screen.getAllByText('não achado nas páginas abertas')).toHaveLength(14)
    expect(screen.getByText('Nenhuma pergunta nos comentários.')).toBeInTheDocument()
  })
})
