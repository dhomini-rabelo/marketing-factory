import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { TiktokSpeaker, TiktokVideoType, type TiktokPagesStudy } from '@/api/models/tiktok-round-data'
import { renderTiktokRound } from '@/pages/channel/tiktok/__tests__/render-tiktok-round'
import {
  makeTiktokContentSheet,
  makeTiktokPost,
  makeTiktokSavedPage,
} from '@/pages/channel/tiktok/__tests__/tiktok-round-factory'
import { ContentInsideVideos } from '@/pages/channel/tiktok/components/chapters/content/content-inside-videos'
import { ContentSection } from '@/pages/channel/tiktok/components/chapters/content/content-section'
import { makeInsidePages } from '@/pages/channel/tiktok/utils/__tests__/inside-pages'

const NOT_SEEN = { missing: 'o usuário não anotou' }

function renderInside(tiktokPages: TiktokPagesStudy) {
  const pages = [makeTiktokSavedPage({ item: 25, readAt: '2026-12-20T12:00:00Z' })]

  return renderTiktokRound(<ContentInsideVideos />, {
    data: { scriptVersion: 2, tiktokPages: { ...tiktokPages, pages } },
  })
}

function readGroup(name: string) {
  return screen.getByRole('region', { name })
}

function readRows(group: string) {
  return within(within(readGroup(group)).getByRole('table')).getAllByRole('row').slice(1)
}

function readCells(row: HTMLElement) {
  return [...row.children].map((cell) => cell.textContent)
}

function readField(label: string) {
  return screen.getByText(label, { selector: 'dt' }).nextElementSibling
}

describe('TikTok videos seen inside', () => {
  it('renders nothing for a round without saved pages', () => {
    const { container } = renderTiktokRound(<ContentInsideVideos />)

    expect(container).toBeEmptyDOMElement()
  })

  it('says that no video was seen inside and shows no table', () => {
    renderInside(makeInsidePages([]))

    expect(screen.getByRole('heading', { name: 'Vídeos por dentro' })).toBeInTheDocument()
    expect(screen.getByText('como o vídeo começa e prende; a meta é olhar até 12')).toBeInTheDocument()
    expect(screen.getByText('Nenhum vídeo foi visto por dentro ainda.')).toBeInTheDocument()
    expect(screen.queryByRole('table')).not.toBeInTheDocument()
    expect(screen.queryByText(/não uma amostra/)).not.toBeInTheDocument()
  })

  it('counts each country group apart and cites the most saved video that beat its likes', () => {
    renderInside(
      makeInsidePages([
        { country: 'BR', likes: '100', saves: '200' },
        { country: 'BR', likes: '900', saves: '50' },
        { country: 'US', likes: '3.995', saves: '4.126' },
        { country: NOT_SEEN, likes: '90', saves: '10' },
      ]),
    )

    expect(
      screen.getByText(
        'Vistos por dentro: 2 do Brasil, 1 do exterior e 1 com país não confirmado. O de @creator3 foi mais salvo (4.126) do que curtido (3.995).',
      ),
    ).toBeInTheDocument()
    expect(screen.getByText(/lido em 20\/12\/2026/)).toHaveTextContent(
      'são vídeos escolhidos para olhar por dentro, não uma amostra.',
    )
  })

  it('keeps only the counts when no video was saved more than liked', () => {
    renderInside(makeInsidePages([{ country: 'BR', likes: '120', saves: '15' }]))

    expect(
      screen.getByText('Vistos por dentro: 1 do Brasil, 0 do exterior e 0 com país não confirmado.'),
    ).toBeInTheDocument()
  })

  it('stacks the three groups, orders each by saves and names the empty one', () => {
    renderInside(
      makeInsidePages([
        { country: 'BR', saves: '10' },
        { country: 'BR', saves: '30' },
        { country: NOT_SEEN, saves: '20' },
      ]),
    )

    expect(screen.getAllByRole('region').map((region) => region.getAttribute('aria-label'))).toEqual([
      'Brasil',
      'Exterior',
      'País não confirmado',
    ])
    expect(readRows('Brasil').map((row) => readCells(row)[4])).toEqual(['30', '10'])
    expect(readRows('País não confirmado')).toHaveLength(1)
    expect(within(readGroup('Exterior')).getByText('nenhum vídeo deste grupo visto por dentro')).toBeInTheDocument()
    expect(within(readGroup('Exterior')).queryByRole('table')).not.toBeInTheDocument()
  })

  it('shows who posted, the opening, the format, who speaks, the country and the numbers', () => {
    const study = makeInsidePages([
      {
        country: 'US',
        opening: 'Pare de anotar',
        sheet: makeTiktokContentSheet({ videoType: TiktokVideoType.UGC, speaker: TiktokSpeaker.ACTOR }),
        likes: '3.995',
        saves: '4.126',
        comments: '100',
      },
    ])
    renderInside(study)
    const [row] = readRows('Exterior')
    const link = within(row).getByRole('link', { name: '@creator1' })

    expect(link).toHaveAttribute('href', study.posts[0].url)
    expect(link).toHaveAttribute('target', '_blank')
    expect(link).toHaveAttribute('rel', 'noopener noreferrer')
    expect(readCells(row).slice(0, 6)).toEqual([
      '@creator1Estados Unidos01/12/2026',
      '“Pare de anotar”vídeo, UGC · ator',
      'sem aviso de publi visto',
      '3.995',
      '4.126',
      '100',
    ])
    expect(within(row).getByRole('button', { name: 'Ficha de @creator1: Pare de anotar' })).toBeInTheDocument()
  })

  it('names the three paid disclosure situations', () => {
    const study = makeInsidePages([
      { paidLabelSeen: true, saves: '30' },
      { paidLabelSeen: false, saves: '20' },
      { paidLabelSeen: NOT_SEEN, saves: '10' },
    ])
    renderInside(study)

    expect(readRows('Brasil').map((row) => readCells(row)[2])).toEqual([
      'publi declarada pelo selo',
      'sem aviso de publi visto',
      'publi não conferida',
    ])
  })

  it('marks the country, the opening and the numbers that are absent', () => {
    renderInside(
      makeInsidePages([{ country: NOT_SEEN, opening: '', likes: NOT_SEEN, saves: NOT_SEEN, comments: NOT_SEEN }]),
    )
    const [row] = readRows('País não confirmado')

    expect(within(row).getByText('país não confirmado')).toHaveClass('italic', 'text-attention')
    expect(within(row).getByText('sem abertura anotada')).toHaveClass('italic', 'text-attention')
    expect(within(row).getAllByText('sem dado')).toHaveLength(3)
    expect(
      within(row).getByRole('button', { name: 'Ficha de @creator1: sem abertura anotada' }),
    ).toBeInTheDocument()
  })

  it('opens the whole sheet with the caption and at most five comment questions', async () => {
    const commentQuestions = ['um?', 'dois?', 'três?', 'quatro?', 'cinco?', 'seis?']
    renderInside(makeInsidePages([{ commentQuestions }]))

    await userEvent.click(screen.getByRole('button', { name: /^Ficha de @creator1/ }))

    expect(readField('Tema')).toHaveTextContent('meeting notes')
    expect(readField('Visualizações')).toHaveTextContent(/^cerca de 1,2 mil$/)
    expect(screen.getByText('Sua ata pronta em um minuto', { exact: false })).toBeInTheDocument()
    expect(screen.getByText('Perguntas nos comentários (resumo do Claude, hipótese)')).toBeInTheDocument()
    const questions = within(screen.getByRole('list', { name: 'Perguntas nos comentários' })).getAllByRole('listitem')
    expect(questions.map((question) => question.textContent)).toEqual(commentQuestions.slice(0, 5))
  })

  it('keeps a video without views in the list and says what is absent in the open sheet', async () => {
    const study = makeInsidePages([{ commentQuestions: [] }])
    const posts = [makeTiktokPost({ ...study.posts[0], views: NOT_SEEN, caption: NOT_SEEN })]
    renderInside({ ...study, posts })

    await userEvent.click(screen.getByRole('button', { name: /^Ficha de @creator1/ }))

    expect(readField('Visualizações')).toHaveTextContent(/^sem dado$/)
    expect(screen.getByText('legenda: sem dado')).toHaveClass('italic', 'text-attention')
    expect(screen.getByText('perguntas dos comentários: sem dado')).toHaveClass('italic', 'text-attention')
  })

  it('enters the content chapter after the hashtags, with its shortcut', () => {
    renderTiktokRound(<ContentSection />, { data: { scriptVersion: 2, tiktokPages: makeInsidePages([{}]) } })
    const ids = [...document.querySelectorAll('[id]')].map((element) => element.id)
    const after = ids.slice(ids.indexOf('conteudo-hashtags') + 1)

    expect(after.find((id) => id.startsWith('conteudo-') || id === 'leitura')).toBe('conteudo-por-dentro')
    expect(screen.getByRole('button', { name: 'Vídeos por dentro' })).toBeInTheDocument()
  })
})
