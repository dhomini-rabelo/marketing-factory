import { expect, test, type Locator, type Page } from '@playwright/test'
import {
  createTiktokProjectViaApi,
  expandEverything,
  findHorizontalOverflows,
  watchConsoleErrors,
  type TiktokVariant,
} from '@e2e/helpers/tiktok-rounds'

const BRANDS_TABLE = 'As 6 marcas no TikTok'
const EDGE_BRANDS_TABLE = 'As 4 marcas no TikTok'
const TIMELINE_TITLE = 'Quem posta, semana a semana'
const MOST_VIEWED = 'Os mais vistos'
const NOT_COLLECTED_BY_ROUND = 'esta rodada não coletou o TikTok dos concorrentes'
const LEADING_CONCLUSION = 'A tl;dv posta quase toda semana; MeetGeek e Tactiq estão paradas.'
const OTTER_CONCLUSION = 'A conta que parece ser da Otter.ai (não confirmada) voltou a postar em dezembro'
const UNCONFIRMED = 'conta não confirmada'
const WIDTHS = [1280, 1024, 768]
const SCREEN_HEIGHT = 800

function chapterOf(page: Page, name: string) {
  return page.getByRole('region', { name, exact: true })
}

function rowOf(table: Locator, name: string) {
  return table.getByRole('row').filter({ hasText: name })
}

function mostViewedOf(brandPanel: Locator) {
  return brandPanel.getByRole('list', { name: MOST_VIEWED }).getByRole('listitem')
}

async function openRound(page: Page, projectId: string) {
  await page.goto(`/projects/${projectId}/channels/tiktok`)
}

async function chooseBrand(page: Page, brand: string) {
  await page.getByRole('group', { name: 'Escolher a marca' }).getByRole('button', { name: brand }).click()

  return page.locator('#concorrentes-marca')
}

async function expectText(scope: Locator, text: string) {
  await expect(scope.getByText(text).first()).toBeVisible()
}

async function topOf(locator: Locator) {
  const box = await locator.boundingBox()

  expect(box).not.toBeNull()
  return box!.y
}

test('the summary compares the six brands before the conclusions', async ({ page, request }) => {
  const errors = watchConsoleErrors(page)
  const { projectId } = await createTiktokProjectViaApi(request, 'pages')

  await openRound(page, projectId)

  const summary = chapterOf(page, 'Resumo')
  const brands = summary.getByRole('table', { name: BRANDS_TABLE })
  await expect(brands.getByRole('rowheader')).toHaveCount(6)
  await expectText(
    summary,
    'Das 5 marcas com o período lido, só a tl;dv postou em quase toda semana (10 ou mais das últimas 12).',
  )
  await expect(rowOf(brands, 'tl;dv').getByRole('cell')).toHaveText([
    '149899',
    '17/12/2026',
    '12',
    '24',
    '2',
    '2.970',
    'não coletado',
    '48 de 1.185 vídeos',
  ])
  await expect(rowOf(brands, 'tl;dv')).not.toContainText(UNCONFIRMED)
  await expect(rowOf(brands, 'Fathom')).toContainText('conta não encontrada: não há dado de postagens.')
  await expect(rowOf(brands, 'Otter.ai')).toContainText(UNCONFIRMED)
  await expect(rowOf(brands, 'Fireflies.ai')).toContainText(UNCONFIRMED)
  const leading = summary.getByText(LEADING_CONCLUSION)
  await expect(leading).toBeVisible()
  expect(await topOf(brands)).toBeLessThan(await topOf(leading))
  const otter = summary.getByRole('listitem').filter({ hasText: OTTER_CONCLUSION })
  await expect(otter).toContainText('cita Otter.ai (@otter.ai) · conta não confirmada')
  await expect(otter).toContainText('certeza baixa')
  expect(errors).toEqual([])
})

test('the competitors chapter shows who posts each week and what each brand posts', async ({ page, request }) => {
  const errors = watchConsoleErrors(page)
  const { projectId } = await createTiktokProjectViaApi(request, 'pages')

  await openRound(page, projectId)

  const competitors = chapterOf(page, 'Concorrentes')
  await expectText(competitors, TIMELINE_TITLE)
  const lines = competitors.getByRole('list', { name: 'Vídeos por semana' }).getByRole('listitem')
  await expect(lines).toHaveCount(6)
  const tldvLine = lines.filter({ hasText: 'tl;dv' })
  await expect(tldvLine).toContainText('não carregado')
  await expect(tldvLine).toContainText('47 vídeos')
  await expect(tldvLine).toContainText('em 23 semanas')

  const tldv = await chooseBrand(page, 'tl;dv')
  await expectText(tldv, 'tl;dv postou 24 vídeos nos últimos 84 dias, com post em 11 das 12 semanas.')
  await expectText(tldv, 'post em 11 de 12 semanas')
  const themes = tldv.getByRole('table', { name: 'Temas dos vídeos' })
  await expect(rowOf(themes, 'Fala de IA')).toContainText('7 de 48')
  await expect(rowOf(themes, 'Fala de IA')).toContainText('11.300')

  const tactiq = await chooseBrand(page, 'Tactiq')
  await expectText(tactiq, 'Tactiq: 0 posts em 84 dias, último em 28/07, parada há 148 dias.')
  await expectText(tactiq, 'Mediana de 798,5, sobre 66 vídeos.')
  await expect(mostViewedOf(tactiq).first()).toContainText('1.500.000 views')
  await expect(mostViewedOf(tactiq).first()).toContainText('fixado')
  expect(errors).toEqual([])
})

test('the edge brands say what was not read, not collected or not there', async ({ page, request }) => {
  const errors = watchConsoleErrors(page)
  const { projectId } = await createTiktokProjectViaApi(request, 'pagesEdge')

  await openRound(page, projectId)

  const summary = chapterOf(page, 'Resumo')
  const brands = summary.getByRole('table', { name: EDGE_BRANDS_TABLE })
  await expectText(
    summary,
    'Das 2 marcas com o período lido, nenhuma postou em quase toda semana (10 ou mais das últimas 12).',
  )
  await expect(rowOf(brands, 'Marca A').getByRole('cell')).toHaveText([
    '12000',
    '23/12/2026',
    'lido desde 26/11',
    'lido desde 26/11',
    'sem número',
    /cerca de 2\.460\s*sobre 19 vídeos/,
    'não coletado',
    '20 de 300 vídeos',
  ])
  await expect(rowOf(brands, 'Marca B')).toContainText(UNCONFIRMED)
  await expect(rowOf(brands, 'Marca B').getByRole('cell')).toHaveText([
    '830',
    '15/12/2026',
    'lido desde 02/12',
    'lido desde 02/12',
    'sem número',
    '1.160',
    'não coletado',
    '3 vídeos',
  ])
  await expect(rowOf(brands, 'Marca C').getByRole('cell')).toHaveText([
    '15',
    'nenhum vídeo no perfil',
    '0',
    '0 posts em 84 dias',
    '0',
    'sem dado',
    'não coletado',
    'nenhum vídeo',
  ])
  await expect(rowOf(brands, 'Marca D').getByRole('cell')).toHaveText([
    '410',
    '24/12/2026',
    '3',
    '3',
    '0,3',
    '1.225',
    'não coletado',
    '4 de 4 vídeos',
  ])

  const brandA = await chooseBrand(page, 'Marca A')
  await expectText(brandA, '20 de 300 vídeos carregados de @exemplo.marcaa')
  await expectText(brandA, 'Marca A (exemplo): lido desde 26/11, sem número de 84 dias nem de semanas.')
  const formats = brandA.getByRole('table', { name: 'Formatos dos vídeos' })
  await expect(rowOf(formats, 'Demonstração na tela')).toContainText('9 de 20')
  await expect(rowOf(formats, 'Demonstração na tela')).toContainText('1 sem visualização, fora da conta')
  await expect(mostViewedOf(brandA).first()).toContainText('cerca de 137 mil views')
  await expectText(brandA, '1 vídeo sem visualização ficou fora da mediana.')

  const brandB = await chooseBrand(page, 'Marca B')
  await expectText(brandB, '3 vídeos carregados de @exemplo.marcab · conta não confirmada')
  await expectText(brandB, 'tema não classificado nos 3 vídeos lidos')
  await expectText(brandB, 'formato não classificado nos 3 vídeos lidos')
  await expect(mostViewedOf(brandB).first()).toContainText('sem legenda: tema não classificado')
  await expect(mostViewedOf(brandB).first()).toContainText(
    'Formato: não coletado: o link colado não traz este dado',
  )
  await expectText(brandB, 'poucos vídeos para comparar')

  const brandC = await chooseBrand(page, 'Marca C')
  await expectText(brandC, '0 de 0 vídeos carregados de @exemplo.marcac')
  await expectText(brandC, 'Marca C (exemplo): nenhum vídeo no perfil.')
  await expect(brandC.getByRole('list', { name: MOST_VIEWED })).toHaveCount(0)

  const brandD = await chooseBrand(page, 'Marca D')
  await expectText(brandD, '4 de 4 vídeos carregados de @exemplo.marcad · conta não confirmada')
  await expectText(brandD, 'post em 3 de 12 semanas')
  await expect(mostViewedOf(brandD).first()).toContainText('24/12/2026')
  await expect(mostViewedOf(brandD).first()).toContainText('ainda não contado no ritmo')
  await expect(mostViewedOf(brandD).first()).toContainText('ainda recebendo visualizações')
  await expectText(brandD, 'poucos vídeos para comparar')
  expect(errors).toEqual([])
})

test('an older round says it did not collect the competitors posts', async ({ page, request }) => {
  const errors = watchConsoleErrors(page)
  const { projectId } = await createTiktokProjectViaApi(request, 'complete')

  await openRound(page, projectId)

  await expectText(chapterOf(page, 'Concorrentes'), NOT_COLLECTED_BY_ROUND)
  await expect(chapterOf(page, 'Resumo')).toBeVisible()
  await expect(page.getByRole('table', { name: /marcas? no TikTok$/ })).toHaveCount(0)
  await expect(page.getByText(TIMELINE_TITLE)).toHaveCount(0)
  await expect(page.getByRole('list', { name: 'Vídeos por semana' })).toHaveCount(0)
  expect(errors).toEqual([])
})

test('the rounds with posts never scroll the page sideways', async ({ page, request }) => {
  const errors = watchConsoleErrors(page)
  const variants: TiktokVariant[] = ['pages', 'pagesEdge']

  for (const variant of variants) {
    const { projectId } = await createTiktokProjectViaApi(request, variant)

    for (const width of WIDTHS) {
      await page.setViewportSize({ width, height: SCREEN_HEIGHT })
      await openRound(page, projectId)
      await expect(page.getByRole('list', { name: 'Vídeos por semana' })).toBeVisible()
      await expect(chapterOf(page, 'Oportunidades')).toBeVisible()
      expect(await findHorizontalOverflows(page), `${variant} ${width}px fechado`).toEqual([])

      await expandEverything(page)
      expect(await findHorizontalOverflows(page), `${variant} ${width}px aberto`).toEqual([])
    }
  }
  expect(errors).toEqual([])
})
