import { screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { XStage, XStageStatus } from '@/api/models/x'
import {
  XLinkDestination,
  XLinkPlacement,
  XPostFormat,
  type XVideo,
  XVideoWatched,
} from '@/api/models/x-competitor'
import {
  buildFoundCompetitor,
  buildPost,
  buildPostIndicator,
  postUrl,
} from '@/pages/x/__tests__/x-competitor-fixtures'
import { openXCompetitor } from '@/pages/x/__tests__/x-competitor-page'
import { buildStages } from '@/pages/x/__tests__/x-util-fixtures'

const SECTION = 'Posts por dentro'

const VIDEO: XVideo = {
  watched: XVideoWatched.PARTIAL,
  firstScene: 'Homem de fone',
  firstLine: 'So anything new?',
  beats: [{ second: 6, shows: 'colegas param de digitar' }],
  productAppears: true,
  productAtSecond: 24,
  captions: true,
  person: false,
  finalCta: null,
}

function buildOpened(count: number) {
  const numbers = Array.from({ length: count }, (_, index) => index + 1)

  return {
    posts: numbers.map((number) => buildPost(number)),
    indicators: numbers.map((number) => buildPostIndicator(number)),
  }
}

function listCards(section: HTMLElement) {
  return Array.from(
    within(section).getByRole('list', { name: 'Posts abertos' }).children,
  ) as HTMLElement[]
}

describe('aba do concorrente: posts por dentro', () => {
  it('ordena por interações, mostra 8 e abre o resto', async () => {
    const { posts, indicators } = buildOpened(10)
    const closed = buildPost(11, { opened: false, text: 'Post fechado' })
    const competitor = buildFoundCompetitor({ posts: [...posts, closed] })
    const view = await openXCompetitor(competitor, { posts: indicators })
    const section = view.section(SECTION)
    const element = view.tab.getByRole('region', { name: SECTION })

    expect(listCards(element)).toHaveLength(8)
    expect(listCards(element)[0]).toHaveTextContent('Post numero 10')
    expect(section.queryByText('Post fechado')).not.toBeInTheDocument()

    await view.user.click(section.getByRole('button', { name: 'ver mais 2' }))

    expect(listCards(element)).toHaveLength(10)
    expect(section.queryByRole('button', { name: /ver mais/ })).not.toBeInTheDocument()
  })

  it('leva o foco ao primeiro post recém-aberto pelo teclado', async () => {
    const { posts, indicators } = buildOpened(10)
    const competitor = buildFoundCompetitor({ posts })
    const view = await openXCompetitor(competitor, { posts: indicators })
    const element = view.tab.getByRole('region', { name: SECTION })

    view.section(SECTION).getByRole('button', { name: 'ver mais 2' }).focus()
    await view.user.keyboard('{Enter}')

    expect(listCards(element)).toHaveLength(10)
    expect(listCards(element)[8]).toHaveFocus()
  })

  it('mostra o vídeo por dentro, a posição, a idade e a hipótese', async () => {
    const competitor = buildFoundCompetitor({
      posts: [
        buildPost(1, {
          format: XPostFormat.VIDEO,
          videoDurationSeconds: 28,
          theme: 'Humor',
          textPt: 'Texto traduzido',
          video: VIDEO,
          promise: 'Quem faltou se atualiza',
          whyItWorked: 'Marcam o colega',
          repliesRead: 9,
          links: [
            {
              url: 'https://tldv.io/guia',
              destination: XLinkDestination.GUIDE,
              placement: XLinkPlacement.FIRST_REPLY,
              offer: '30% no plano anual',
            },
          ],
        }),
      ],
    })
    const view = await openXCompetitor(competitor, {
      posts: [buildPostIndicator(1, { multiple: 2.8, quarter: 3, quarterRank: 1, ageDays: 150 })],
    })
    const section = view.section(SECTION)

    expect(section.getByText('2,8× sobre o normal de hoje')).toBeInTheDocument()
    expect(section.getByText(/Vídeo, 0:28 · Humor/)).toHaveTextContent(
      'há 5 meses · Post com mais interação no trimestre 3',
    )
    expect(section.getByText('Texto traduzido')).toBeInTheDocument()
    expect(section.getByText('Vídeo longo: visto o começo e o fim')).toBeInTheDocument()
    expect(section.getByText('Homem de fone')).toBeInTheDocument()
    expect(section.getByText(/Quem faltou se atualiza/)).toBeInTheDocument()

    await view.user.click(section.getByText('Cenas, chamada, métricas e hipótese'))

    expect(section.getByText('6 s: colegas param de digitar')).toBeInTheDocument()
    expect(section.getByText('aparece aos 24 s')).toBeInTheDocument()
    expect(section.getByText(/Link na primeira resposta/)).toHaveTextContent(
      'destino: Guia · oferta: 30% no plano anual',
    )
    expect(section.getByText('Respostas lidas: 9')).toBeInTheDocument()
    expect(section.getByText('Interações por mil views: 13')).toBeInTheDocument()
    expect(section.getByText('Hipótese')).toBeInTheDocument()
    expect(section.getByText('Marcam o colega')).toBeInTheDocument()
  })

  it.each([
    [{ isRepost: true }, 10, 'repost, não se compara'],
    [{}, 3, 'cedo para comparar'],
    [{}, 30, 'Sem comparação com o normal da conta'],
  ])('explica o múltiplo ausente de %o com %i dias', async (post, ageDays, expected) => {
    const competitor = buildFoundCompetitor({ posts: [buildPost(1, post)] })
    const view = await openXCompetitor(competitor, {
      posts: [buildPostIndicator(1, { multiple: null, ageDays })],
    })

    expect(view.section(SECTION).getByText(expected)).toBeInTheDocument()
  })

  it('diz que não assistiu ao vídeo com o motivo e que post sem vídeo não tem cenas', async () => {
    const competitor = buildFoundCompetitor({
      posts: [
        buildPost(1, {
          format: XPostFormat.VIDEO,
          video: { ...VIDEO, watched: XVideoWatched.NOT_WATCHED },
        }),
        buildPost(2, { structure: 'Pergunta e resposta' }),
      ],
      limits: { postsSeen: 2, notes: null, missing: [{ field: 'video', reason: 'Não carregou' }] },
    })
    const view = await openXCompetitor(competitor)
    const section = view.section(SECTION)

    expect(section.getByText('O bot não conseguiu assistir')).toBeInTheDocument()
    expect(section.getByText('Não carregou')).toBeInTheDocument()
    expect(section.getByText('Pergunta e resposta')).toBeInTheDocument()
    expect(section.getByText('Cenas: não se aplica')).toBeInTheDocument()
  })

  it('mostra o motivo quando nenhum post foi aberto', async () => {
    const competitor = buildFoundCompetitor({
      stages: buildStages(XStageStatus.DONE, { [XStage.INSIDE]: XStageStatus.NOT_STARTED }),
    })
    const view = await openXCompetitor(competitor)

    expect(view.section(SECTION).getByText('Ainda não coletado')).toBeInTheDocument()
  })

  it('leva da prova de uma conclusão ao post escondido e o abre', async () => {
    const { posts, indicators } = buildOpened(10)
    const competitor = buildFoundCompetitor({
      posts,
      summary: [{ claim: 'Humor rende', evidenceUrls: [postUrl(1)], useForUs: 'Testar humor' }],
    })
    const view = await openXCompetitor(competitor, { posts: indicators })
    const opening = within(screen.getByRole('region', { name: 'Empresas' }))
    const allPosts = view.tab.getByRole('region', { name: 'Todos os posts' })

    const element = view.tab.getByRole('region', { name: SECTION })

    expect(within(element).queryByText('Post numero 1')).toBeNull()

    await view.user.click(opening.getByText('Ver os posts e as frases'))
    await view.user.click(opening.getByRole('button', { name: /Post numero 1/ }))

    const row = within(allPosts)
      .getByText('Post numero 1', { selector: 'summary *' })
      .closest('details') as HTMLDetailsElement

    expect(row.open).toBe(true)
    expect(row).toHaveFocus()

    expect(listCards(element)).toHaveLength(8)

    await view.user.click(within(row).getByRole('button', { name: 'Ver o post por dentro' }))

    const card = within(element).getByText('Post numero 1').closest('li') as HTMLElement
    const details = card.querySelector('details') as HTMLDetailsElement

    expect(listCards(element)).toHaveLength(10)
    expect(details.open).toBe(true)
    expect(details).toHaveFocus()
  })
})
