import { screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { type XCompetitor, XStage, XStageStatus } from '@/api/models/x'
import { type XPost, XPostFormat, XPostSource } from '@/api/models/x-competitor'
import type { XPostIndicator } from '@/api/models/x-indicators'
import {
  type XConclusion,
  XEvidenceKind,
  XCertainty,
  XConclusionChapter,
} from '@/api/models/x-round-document'
import {
  buildFoundCompetitor,
  buildPost,
  NAME,
  buildPostIndicator,
  postUrl,
} from '@/pages/x/__tests__/x-competitor-fixtures'
import { openXCompetitor } from '@/pages/x/__tests__/x-competitor-page'
import { buildIndicators, renderXRounds } from '@/pages/x/__tests__/x-render-page'
import {
  HEADLINE_CONCLUSION,
  buildIndicator,
  buildRound,
  buildStages,
  buildSynthesis,
} from '@/pages/x/__tests__/x-util-fixtures'
import { orderXPosts, XPostOrder } from '@/pages/x/utils/x-all-posts'
import { buildXCompetitorKey } from '@/pages/x/utils/x-competitor-keys'

const SECTION = 'Todos os posts'

function buildPosts(count: number, overrides: (number: number) => Partial<XPost> = () => ({})) {
  return Array.from({ length: count }, (_, index) =>
    buildPost(index + 1, { opened: false, ...overrides(index + 1) }),
  )
}

function buildAmounts(count: number, overrides: Partial<XPostIndicator> = {}) {
  return Array.from({ length: count }, (_, index) =>
    buildPostIndicator(index + 1, { multiple: index + 1, ...overrides }),
  )
}

async function open(
  posts: XPost[],
  amounts = buildAmounts(posts.length),
  overrides: Partial<XCompetitor> = {},
) {
  const competitor = buildFoundCompetitor({ posts, ...overrides })
  const view = await openXCompetitor(competitor, { posts: amounts })
  return { ...view, element: view.tab.getByRole('region', { name: SECTION }) }
}

function listRows(element: HTMLElement) {
  const list = within(element).getByRole('list', { name: 'Posts' })
  return Array.from(list.children) as HTMLElement[]
}

describe('todos os posts do concorrente no X', () => {
  it('mostra 10 linhas pelo maior múltiplo e abre o resto', async () => {
    const { element, user } = await open(buildPosts(12))

    expect(listRows(element)).toHaveLength(10)
    expect(listRows(element)[0].textContent).toContain('Post numero 12')

    await user.click(within(element).getByRole('button', { name: 'Ver todos os 12' }))

    expect(listRows(element)).toHaveLength(12)
  })

  it('mostra na coluna × só o múltiplo, com o resto da frase para a tela estreita e o leitor', async () => {
    const { element } = await open(buildPosts(1))
    const multiple = listRows(element)[0].querySelector('strong') as HTMLElement

    expect(multiple).toHaveTextContent(/^1,0× sobre o normal de hoje$/)
    expect(within(multiple).getByText('sobre o normal de hoje')).toHaveClass('sm:sr-only')
  })

  it('sem o normal da conta, destaca o texto do post e explica o motivo uma vez', async () => {
    const posts = buildPosts(2)
    const competitor = buildFoundCompetitor({ posts })
    const { tab } = await openXCompetitor(competitor, {
      posts: buildAmounts(2, { multiple: null }),
      indicators: [
        buildIndicator({
          key: buildXCompetitorKey(NAME, 'medianInteractions'),
          value: null,
          sample: 0,
        }),
      ],
    })
    const element = tab.getByRole('region', { name: SECTION })

    expect(
      within(element).getAllByText(
        'Sem comparação com o normal da conta: são precisos 3 posts recentes para calcular, e a coleta não leu nenhum.',
      ),
    ).toHaveLength(1)
    for (const row of listRows(element)) {
      expect(within(row).getByText('sem comparação').tagName).toBe('SPAN')
      expect(row.querySelector('summary [lang]')).toHaveClass('font-bold')
      expect(row.querySelector('summary')?.textContent).not.toContain('não calculado')
    }
  })

  it('com o normal da conta calculado, não explica a falta de comparação', async () => {
    const { element } = await open(buildPosts(1))

    expect(element.textContent).not.toContain('Sem comparação com o normal da conta')
  })

  it('põe cada post numa linha com formato, tema e abertura em células próprias', async () => {
    const posts = buildPosts(1, () => ({ theme: null, format: XPostFormat.VIDEO }))
    const { element } = await open(posts)
    const [row] = listRows(element)

    for (const column of ['×', 'Texto', 'Formato', 'Tema', 'Abertura']) {
      expect(within(element).getByText(column, { selector: '[aria-hidden] > span' })).toBeTruthy()
    }
    expect(within(row).getByText('Formato:').parentElement?.textContent).toContain('Vídeo')
    expect(within(row).getByText('Tema:').parentElement?.textContent).toBe('Tema: sem tema')
    expect(within(row).getByText('Abertura:').parentElement?.textContent).toMatch(/^Abertura: .+/)
  })

  it('filtra, ordena e limpa os filtros', async () => {
    const posts = buildPosts(3, (number) => ({
      format: number === 2 ? XPostFormat.VIDEO : XPostFormat.TEXT,
      source: number === 3 ? XPostSource.SEARCH : XPostSource.RECENT,
    }))
    const { element, user } = await open(posts)
    const scope = within(element)

    await user.selectOptions(scope.getByLabelText('Formato'), XPostFormat.VIDEO)
    expect(listRows(element)).toHaveLength(1)

    await user.selectOptions(scope.getByLabelText('Origem'), XPostSource.SEARCH)
    expect(element.textContent).toContain('Nenhum post com esses filtros')

    await user.click(scope.getByRole('button', { name: 'limpar filtros' }))
    await user.selectOptions(scope.getByLabelText('Ordem'), XPostOrder.LOWEST_MULTIPLE)

    expect(listRows(element)[0].textContent).toContain('Post numero 1')
    expect(listRows(element)[2].textContent).toContain('melhores de 12 meses')
  })

  it('junta no filtro o mesmo tema escrito com outra caixa', async () => {
    const themes = ['Reuniões', 'reuniões ', 'Preço']
    const posts = buildPosts(3, (number) => ({ theme: themes[number - 1] }))
    const { element, user } = await open(posts)
    const filter = within(element).getByLabelText('Tema')

    expect(within(filter).queryByRole('option', { name: 'reuniões' })).toBeNull()

    await user.selectOptions(filter, 'Reuniões')

    expect(listRows(element)).toHaveLength(2)
  })

  it('deixa o que não tem número no fim em qualquer ordem', () => {
    const posts = buildPosts(3)
    const amounts = [
      buildPostIndicator(1, { multiple: null }),
      buildPostIndicator(2, { multiple: 2 }),
      buildPostIndicator(3, { multiple: 3 }),
    ]
    const order = (value: XPostOrder) =>
      orderXPosts(posts, value, amounts).map((post) => post.url)

    expect(order(XPostOrder.HIGHEST_MULTIPLE)).toEqual([3, 2, 1].map(postUrl))
    expect(order(XPostOrder.LOWEST_MULTIPLE)).toEqual([2, 3, 1].map(postUrl))
  })

  it('explica por que o post não foi aberto e marca as etiquetas', async () => {
    const posts = buildPosts(2, (number) => ({ isThread: number === 1 }))
    const amounts = [
      buildPostIndicator(1, { multiple: 2, amongStrongest: false, ageDays: 3 }),
      buildPostIndicator(2, { multiple: 1, amongStrongest: true }),
    ]
    const { element } = await open(posts, amounts)
    const [first, second] = listRows(element)

    expect(first.textContent).toContain('thread')
    expect(first.textContent).toContain('menos de 7 dias: fora da mediana')
    expect(first.textContent).toContain('Não foi aberto: ficou fora dos 12 mais fortes')
    expect(second.textContent).toContain('A coleta não anotou o motivo')
  })

  it('leva o post aberto até os posts por dentro', async () => {
    const { element, user, tab } = await open([buildPost(1)], buildAmounts(1), {
      stages: buildStages(XStageStatus.DONE, { [XStage.INSIDE]: XStageStatus.DONE }),
    })

    await user.click(within(element).getByRole('button', { name: 'Ver o post por dentro' }))

    const inside = tab.getByRole('region', { name: 'Posts por dentro' })
    const details = inside.querySelector('details')
    expect(details?.open).toBe(true)
    expect(document.activeElement).toBe(details)
  })

  it('mostra o post escondido quando a prova leva a ele', async () => {
    const posts = buildPosts(12)
    const competitor = buildFoundCompetitor({ posts })
    const conclusion: XConclusion = {
      title: 'Post fraco',
      support: 'Publicam',
      chapter: XConclusionChapter.POSTS,
      certainty: XCertainty.MEDIUM,
      certaintyReason: 'Amostra pequena',
      limit: 'Amostra pequena',
      evidence: [{ kind: XEvidenceKind.POST, url: postUrl(1) }],
    }
    const synthesis = buildSynthesis({ conclusions: [HEADLINE_CONCLUSION, conclusion] })
    const { user } = renderXRounds([buildRound({ competitors: [competitor], synthesis })], {
      indicators: buildIndicators({ posts: buildAmounts(12) }),
    })
    const card = within(await screen.findByRole('article', { name: 'Post fraco' }))

    await user.click(card.getByRole('button', { name: /^\d+ provas?$/ }))
    await user.click(card.getByRole('button', { name: /Post numero 1/ }))

    const element = screen.getByRole('region', { name: SECTION })
    const rows = listRows(element)
    expect(rows).toHaveLength(12)
    expect(document.activeElement).toBe(rows[11].querySelector('details'))
  })
})
