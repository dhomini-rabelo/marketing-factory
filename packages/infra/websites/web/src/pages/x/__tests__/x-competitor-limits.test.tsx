import { within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { type XCompetitor, XStage, XStageStatus, XTool } from '@/api/models/x'
import {
  XCoverageStatus,
  XPostSource,
  XSearchCheckStatus,
  XSearchMethod,
} from '@/api/models/x-competitor'
import { XIndicatorUnit } from '@/api/models/x-indicators'
import {
  buildCoverage,
  buildFoundCompetitor,
  buildPost,
  NAME,
} from '@/pages/x/__tests__/x-competitor-fixtures'
import { openXCompetitor } from '@/pages/x/__tests__/x-competitor-page'
import { buildIndicator, buildStages } from '@/pages/x/__tests__/x-util-fixtures'
import { buildXCompetitorKey } from '@/pages/x/utils/x-competitor-keys'

const SECTION = 'Ritmo e limites'
const WEEKS = 'Posts em cada semana'
const RECENT = {
  start: '2026-09-02',
  end: '2026-12-01',
  oldestPostRead: '2026-11-20',
  reachedLimit: false,
  wasInterrupted: false,
  isContinuous: true,
}

async function open(overrides: Partial<XCompetitor> = {}) {
  const key = buildXCompetitorKey(NAME, 'postsPerWeek')
  const indicator = buildIndicator({ key, value: 3 })
  const view = await openXCompetitor(buildFoundCompetitor(overrides), { indicators: [indicator] })
  const element = view.tab.getByRole('region', { name: SECTION })
  return { ...view, element, section: within(element) }
}

function listItems(element: HTMLElement) {
  return Array.from(element.children).map((item) => item.textContent)
}

function listWeekSentences(element: HTMLElement) {
  return Array.from(element.children).map((item) => item.querySelector('.sr-only')?.textContent)
}

function buildPostAt(number: number, day: string, source = XPostSource.RECENT, isRepost = false) {
  return buildPost(number, { publishedAt: `${day}T12:00:00.000Z`, source, isRepost })
}

describe('ritmo e limites do concorrente no X', () => {
  it('conta por semana os posts recentes sem repost, até a leitura parar no limite', async () => {
    const { element, section } = await open({
      recent: { ...RECENT, reachedLimit: true },
      posts: [
        buildPostAt(1, '2026-12-01'),
        buildPostAt(2, '2026-11-25'),
        buildPostAt(3, '2026-11-24'),
        buildPostAt(4, '2026-11-30', XPostSource.SEARCH),
        buildPostAt(5, '2026-11-30', XPostSource.RECENT, true),
      ],
    })

    expect(element.querySelector('[data-indicator]')?.textContent).toContain('3')
    expect(listWeekSentences(section.getByRole('list', { name: WEEKS }))).toEqual([
      '25/11/2026 a 01/12/2026: 2',
      '20/11/2026 a 24/11/2026: 1 (semana incompleta)',
    ])
  })

  it('diz a unidade do ritmo uma vez só, no rótulo', async () => {
    const key = buildXCompetitorKey(NAME, 'postsPerWeek')
    const indicator = buildIndicator({ key, value: 1.5, unit: XIndicatorUnit.PER_WEEK })
    const view = await openXCompetitor(buildFoundCompetitor(), { indicators: [indicator] })
    const rhythm = view.tab.getByRole('region', { name: SECTION })
    const summary = view.tab.getByRole('region', { name: 'Resumo' })

    expect(within(rhythm).getByText('Posts por semana:').textContent).toBe('Posts por semana: 1,5')
    expect(within(summary).getByText('Posts por semana').nextElementSibling?.textContent).toBe('1,5')
  })

  it('conta até o começo do período quando a leitura chegou ao fim', async () => {
    const { section } = await open({ recent: { ...RECENT, start: '2026-11-18' } })

    expect(listWeekSentences(section.getByRole('list', { name: WEEKS }))).toEqual([
      '25/11/2026 a 01/12/2026: 0',
      '18/11/2026 a 24/11/2026: 0',
    ])
  })

  it('desenha uma coluna por semana, com a data de início e a marca da incompleta', async () => {
    const { element, section } = await open({
      recent: { ...RECENT, reachedLimit: true },
      posts: [buildPostAt(1, '2026-12-01'), buildPostAt(2, '2026-11-25')],
    })

    const columns = section.getByRole('list', { name: WEEKS }).children
    const [newest, oldest] = Array.from(columns) as HTMLElement[]

    expect(within(newest).getByText('25/11')).toBeTruthy()
    expect(within(newest).getByText('2', { exact: true })).toBeTruthy()
    expect(within(oldest).getByText('20/11')).toBeTruthy()
    expect(within(oldest).getByText('0*')).toBeTruthy()
    expect(element.textContent).toContain('* semana incompleta')
  })

  it('não calcula o ritmo quando a lista do X pulou posts', async () => {
    const { element, section } = await open({ recent: { ...RECENT, isContinuous: false } })

    expect(element.textContent).toContain('não calculado, a lista do X pulou posts')
    expect(section.queryByRole('list', { name: WEEKS })).toBeNull()
    expect(element.querySelector('[data-indicator]')).toBeNull()
  })

  it('diz que os posts recentes não foram coletados', async () => {
    const { element, section } = await open({
      stages: buildStages(XStageStatus.DONE, { [XStage.RECENT]: XStageStatus.NOT_STARTED }),
    })

    expect(element.textContent).toContain('Ainda não coletado')
    expect(section.queryByRole('list', { name: WEEKS })).toBeNull()
  })

  it('na amostra antiga, a cobertura da busca não fazia parte da leitura', async () => {
    const competitor = buildFoundCompetitor({
      coverage: [buildCoverage(1, XCoverageStatus.NOT_STARTED)],
    })
    const view = await openXCompetitor(competitor, {}, { tool: XTool.CLAUDE_CODE })
    const element = view.tab.getByRole('region', { name: SECTION })

    expect(within(element).getByText('não fazia parte desta leitura')).toBeInTheDocument()
    expect(within(element).queryByRole('list', { name: 'Cobertura da busca' })).toBeNull()
    expect(element.textContent).not.toContain('Ainda não procurado')
  })

  it('mostra cada trimestre procurado com datas, termo, método e situação', async () => {
    const stopped = buildCoverage(2, XCoverageStatus.INTERRUPTED)
    const { section } = await open({
      coverage: [
        buildCoverage(1),
        { ...stopped, method: XSearchMethod.ADVANCED_FORM, reachedLimit: true },
      ],
    })

    const list = section.getByRole('list', { name: 'Cobertura da busca' })
    const [first, second] = listItems(list)
    expect(first).toContain('02/12/2025 a 01/03/2026')
    expect(first).toContain('Termo: from:tldv')
    expect(first).toContain('Método: Aba Top da busca')
    expect(first).toContain('Lidos: 10. Válidos: 3')
    expect(first).toContain('Procurado')
    expect(first).not.toContain('parou no limite')
    expect(second).toContain('Formulário de busca avançada')
    expect(second).toContain('A busca parou antes do fim')
    expect(second).toContain('parou no limite')
  })

  it('mostra o motivo quando não há cobertura gravada', async () => {
    const { element } = await open({
      limits: { postsSeen: 0, notes: null, missing: [{ field: 'coverage', reason: 'sem busca' }] },
    })

    expect(element.textContent).toContain('sem busca')
  })

  it.each([
    [XSearchCheckStatus.PASSED, 3, 'Achou 3 dos 3 posts recentes mais fortes'],
    [XSearchCheckStatus.FAILED, 1, 'Achou só 1 de 3: pode faltar post bom'],
    [XSearchCheckStatus.NOT_POSSIBLE, 0, 'Não deu para conferir'],
  ])('diz se a busca é confiável: %s', async (status, found, text) => {
    const { section } = await open({ searchCheck: { status, found, expected: 3 } })

    expect(section.getByText(text)).toBeTruthy()
  })

  it('lista o que faltou, uma linha por campo, sem o texto do coletor nem chave interna', async () => {
    const missing = [
      { field: 'representatives', reason: 'o X limitou a busca' },
      { field: 'campo novo', reason: 'não apareceu' },
    ]
    const { section } = await open({ limits: { postsSeen: 0, notes: null, missing } })

    const list = section.getByRole('list', { name: 'O que faltou' })
    const lines = within(list).getAllByRole('listitem')
    expect(lines).toHaveLength(2)
    expect(lines[0].textContent).toContain('Quem fala pela empresa:')
    expect(lines[1].textContent).toContain('Parte da coleta:')
    expect(list.textContent).not.toContain('o X limitou a busca')
    expect(list.textContent).not.toContain('campo novo')
    expect(section.queryByText('Nada faltou')).toBeNull()
  })

  it('diz qual parte falta em cada linha, sem repetir linha e começando em maiúscula', async () => {
    const missing = [
      'stages.people',
      'recent.posts',
      'searchCheck',
      'posts.video',
      'positioning.audience',
      'positioning.difference',
      'posts[pinned].metrics.views',
    ].map((field) => ({ field, reason: 'não apareceu' }))
    const { section } = await open({ limits: { postsSeen: 0, notes: null, missing } })

    const list = section.getByRole('list', { name: 'O que faltou' })
    const parts = within(list)
      .getAllByRole('listitem')
      .map((line) => line.textContent?.split(':')[0])
    expect(parts).toEqual([
      'Quem fala pela empresa',
      'Posts recentes',
      'Conferência da busca',
      'Vídeo dos posts',
      'Público-alvo no posicionamento',
      'Diferença para os concorrentes no posicionamento',
      'Visualizações do post fixado',
    ])
  })

  it('diz que nada faltou quando a lista está vazia', async () => {
    const { section } = await open()

    expect(section.getByText('Nada faltou')).toBeTruthy()
  })
})
