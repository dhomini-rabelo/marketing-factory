import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { XStage, XStageStatus } from '@/api/models/x'
import { renderXChapter } from '@/pages/x/__tests__/x-render-chapter'
import { renderXRounds } from '@/pages/x/__tests__/x-render-page'
import {
  buildCompetitor,
  buildRound,
  buildStages,
  buildSynthesis,
} from '@/pages/x/__tests__/x-util-fixtures'
import { XCollectionAbout } from '@/pages/x/components/overview/x-collection-about'

const TITLE = 'O que foi lido'

const competitor = buildCompetitor({
  collectedAt: '2026-12-10T12:00:00.000Z',
  stages: buildStages(XStageStatus.DONE, { [XStage.BEST]: XStageStatus.INTERRUPTED }),
  limits: {
    postsSeen: 1200,
    notes: 'A busca avançada parou de carregar.',
    missing: [{ field: 'mentions', reason: 'Sem tempo para as menções' }],
  },
})

async function renderSection(overrides: Parameters<typeof buildRound>[0]) {
  renderXRounds([buildRound(overrides)])

  return within(await screen.findByRole('region', { name: TITLE }))
}

describe('X overview about this collection', () => {
  it('shows the totals of the round', async () => {
    const section = await renderSection({ competitors: [competitor] })

    expect(section.getByText('posts vistos').nextSibling).toHaveTextContent('1.200')
    expect(section.getByText('partes já lidas').nextSibling).toHaveTextContent('1')
  })

  it('keeps the totals inside a card', async () => {
    const section = await renderSection({})

    expect(section.getByText('posts vistos').closest('.bg-card')).toHaveClass('rounded-3', 'shadow-1')
  })

  it('keeps the reading of every document behind one disclosure', async () => {
    const section = await renderSection({ competitors: [competitor] })
    const disclosure = section.getByText('Leitura por concorrente e o que faltou').closest('details')

    expect(disclosure).not.toHaveAttribute('open')
    expect(disclosure).toContainElement(section.getByText('tl;dv'))
    expect(disclosure).not.toContainElement(section.getByText('posts vistos'))
  })

  it('counts each saved post of every document once', async () => {
    const post = (id: number) => ({
      url: `https://x.com/someone/status/${id}`,
    })
    const round = buildRound({
      competitors: [
        buildCompetitor({
          posts: [post(1), post(2)],
          mentions: [{ ...post(3), rivals: [] }],
          representatives: [{ url: 'https://x.com/pessoa', posts: [post(4), post(1)] }],
        } as unknown as Parameters<typeof buildCompetitor>[0]),
      ],
      creators: {
        collectedAt: '2026-12-10T12:00:00.000Z',
        creators: [{ videos: [post(5)] }],
        outOfFilter: [post(6)],
        signals: [],
        limits: { postsSeen: 0, notes: null, missing: [] },
      },
      category: {
        collectedAt: '2026-12-10T12:00:00.000Z',
        requests: [post(7)],
        searches: [],
        signals: [],
        limits: { postsSeen: 0, notes: null, missing: [] },
      },
    } as unknown as Parameters<typeof buildRound>[0])
    renderXChapter(<XCollectionAbout />, round)

    const section = within(screen.getByRole('region', { name: TITLE }))
    expect(section.getByText('posts na pesquisa').nextSibling).toHaveTextContent('7')
  })

  it('names the missing field in words', async () => {
    const section = await renderSection({
      competitors: [
        buildCompetitor({
          limits: {
            postsSeen: 0,
            notes: null,
            missing: [{ field: 'metrics.bookmarks', reason: 'o X não mostra' }],
          },
        }),
      ],
    })

    expect(section.getByRole('list', { name: 'Lacunas: tl;dv', hidden: true })).toHaveTextContent(
      'Salvos: Procuramos e não achamos salvos.',
    )
  })

  it('opens what a document says about its own reading', async () => {
    const user = userEvent.setup()
    const section = await renderSection({ competitors: [competitor] })

    await user.click(section.getByText('tl;dv'))

    expect(section.getByText('· lido em 10/12/2026 · posts vistos: 1.200')).toBeInTheDocument()
    expect(section.queryByText('A busca avançada parou de carregar.')).not.toBeInTheDocument()
    expect(section.getByRole('list', { name: 'Lacunas: tl;dv' })).toHaveTextContent(
      'Menções: Procuramos e não achamos menções.',
    )
    expect(section.getByRole('list', { name: 'Etapas não terminadas: tl;dv' })).toHaveTextContent(
      'melhores posts: leitura interrompida',
    )
  })

  it('shows when the synthesis was written', async () => {
    const section = await renderSection({ synthesis: buildSynthesis() })

    expect(section.getByText('· escrita em 20/12/2026')).toBeInTheDocument()
  })

  it.each([
    [XStageStatus.NOT_STARTED, 'A procura por pessoas ainda não começou.', 'Procuramos'],
    [XStageStatus.DONE, 'Procuramos e não achamos quem fala pela empresa.', 'ainda não começou'],
    [XStageStatus.INTERRUPTED, 'Leitura interrompida. Vai mostrar quem fala', 'Procuramos'],
  ])('says what happened to a %s people search without the collector text', async (status, text, other) => {
    const section = await renderSection({
      competitors: [
        buildCompetitor({
          stages: buildStages(XStageStatus.DONE, { [XStage.PEOPLE]: status }),
          limits: {
            postsSeen: 0,
            notes: null,
            missing: [{ field: 'representatives', reason: 'Ninguém encontrado' }],
          },
        }),
      ],
    })

    const list = section.getByRole('list', { name: 'Lacunas: tl;dv', hidden: true })
    expect(list).toHaveTextContent(text)
    expect(list).not.toHaveTextContent(other)
    expect(list).not.toHaveTextContent('Ninguém encontrado')
  })

  it('lists the companies and documents that were not read', async () => {
    const section = await renderSection({ competitors: [competitor] })

    const list = section.getByRole('list', { name: 'O que não foi lido' })
    expect(list).toHaveTextContent('Ainda não lidas:')
    expect(list).toHaveTextContent('A síntese ainda não foi escrita')
  })
})
