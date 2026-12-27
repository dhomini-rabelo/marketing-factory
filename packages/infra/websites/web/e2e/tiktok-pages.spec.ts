import { expect, test, type Locator, type Page } from '@playwright/test'
import {
  createTiktokProjectViaApi,
  expandEverything,
  findHorizontalOverflows,
  readTiktokRoundViaApi,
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
const NOT_FOUND_ACCOUNT = 'conta não encontrada'
const EDGE_UGC_OPENING =
  'Achamos vídeos de terceiros sobre 2 das 3 marcas com busca salva: pelo menos 2 do Brasil, 2 do exterior e 3 com país não confirmado. 2 declaram parceria; 2 não conferidos.'
const UGC_TABLE = 'UGC por marca'
const REPEAT_TABLE = 'Criadores que repetem'
const LAST_MONTH = 'dez/26, até 23/12'
const BRAZIL_BY_MONTH = 'Vídeos de terceiros por mês: Brasil'
const REPEATED_CREATOR = '@exemplo.criador1'
const UGC_NOT_SEARCHED = 'não coletado: nenhuma busca de marca salva'
const BRAND_NOT_SEARCHED = 'não coletado: nenhuma busca desta marca salva'
const THIRD_PARTY_VIDEOS_SENTENCE =
  'Li a página de 5 vídeos de outras pessoas sobre três concorrentes: 2 sobre a Otter, 2 sobre a Fireflies e 1 sobre a tl;dv, publicados entre 2023 e 2025. Foram achados por busca na web e não mostram com que frequência saem.'
const OUTSIDE_TIKTOK_CRITERIA =
  /^Lido fora do TikTok: \d+ criador(es)? confirmados?, \d+ citados? em sites e \d+ valor(es)? de pagamento$/
const COMPETITORS_WEB_DETAILS =
  /^Fora do TikTok: o que a web conta, \d+ fichas?, mapa de promessas, Brasil, \d+ queixas? repetidas? e anúncios na Europa$/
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
    '149.899',
    '17/12/2026',
    '12',
    '24',
    '2',
    '2.970',
    'não coletado',
    '48 de 1.185 vídeos',
  ])
  await expect(rowOf(brands, 'tl;dv')).not.toContainText(UNCONFIRMED)
  await expect(rowOf(brands, 'Tactiq').getByRole('cell').nth(1)).toContainText('parada há 148 dias')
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
  const webDetails = competitors.locator('details').filter({ has: page.getByText(COMPETITORS_WEB_DETAILS) })
  await expect(webDetails).not.toHaveAttribute('open')
  await expect(webDetails.getByRole('table')).toHaveCount(0)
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

test('the competitors chapter leaves what is from outside TikTok collapsed, after the posts', async ({
  page,
  request,
}) => {
  const errors = watchConsoleErrors(page)
  const { projectId, rounds } = await createTiktokProjectViaApi(request, 'pages')
  const { data } = await readTiktokRoundViaApi(request, projectId, rounds[0].id)

  await openRound(page, projectId)

  const competitors = chapterOf(page, 'Concorrentes')
  const timeline = competitors.getByText(TIMELINE_TITLE).last()
  const question = competitors.getByText(data.competitors.opening!.question)
  const summary = competitors.getByText(COMPETITORS_WEB_DETAILS)
  await expect(summary).toBeVisible()
  expect(await topOf(timeline)).toBeLessThan(await topOf(question))
  expect(await topOf(question)).toBeLessThan(await topOf(summary))

  const webDetails = competitors.locator('details').filter({ has: page.getByText(COMPETITORS_WEB_DETAILS) })
  await summary.click()
  await expect(webDetails).toHaveAttribute('open')
  await expect(webDetails.getByRole('table').first()).toBeVisible()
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
    '12.000',
    '23/12/2026',
    'lido desde 26/11',
    'lido desde 26/11',
    'sem número',
    /cerca de 2\.460\s*sobre 19 vídeos/,
    /pelo menos 6\s*de 4 contas/,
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
    /pelo menos 2\s*de 2 contas/,
    '3 vídeos',
  ])
  await expect(rowOf(brands, 'Marca C').getByRole('cell')).toHaveText([
    '15',
    'nenhum vídeo no perfil',
    '0',
    '0',
    '0',
    'sem dado',
    'nenhum achado',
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
  await expectText(summary, 'O número soma Brasil, exterior e país não confirmado')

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

test('the creators chapter shows who outside the brand posts about each one', async ({ page, request }) => {
  const errors = watchConsoleErrors(page)
  const { projectId } = await createTiktokProjectViaApi(request, 'pagesEdge')

  await openRound(page, projectId)

  const creators = chapterOf(page, 'Criadores')
  const ugc = creators.locator('#criadores-ugc')
  await expectText(ugc, EDGE_UGC_OPENING)
  const table = ugc.getByRole('table', { name: UGC_TABLE })
  await expect(table.getByRole('columnheader')).toHaveText(['Marca', 'Brasil', 'Exterior', 'País não confirmado'])
  await expect(table.getByRole('rowheader')).toHaveCount(4)
  await expect(rowOf(table, 'Marca A').getByRole('rowheader')).toContainText('pelo menos 6 vídeos, de 4 contas')
  await expect(rowOf(table, 'Marca A').getByRole('cell')).toHaveCount(3)
  await expect(rowOf(table, 'Marca B').getByRole('rowheader')).toContainText(UNCONFIRMED)
  await expect(rowOf(table, 'Marca B').getByRole('rowheader')).toContainText('pelo menos 2 vídeos, de 2 contas')
  await expect(rowOf(table, 'Marca C')).toContainText(
    'nenhum vídeo de terceiros achado nas buscas feitas: "marca c exemplo" e "marca c exemplo reunião"',
  )
  await expect(rowOf(table, 'Marca D')).toContainText(BRAND_NOT_SEARCHED)

  const firstVideo = rowOf(table, 'Marca A').getByRole('listitem').filter({ hasText: '10/12/2026' })
  await expect(firstVideo).toContainText(REPEATED_CREATOR)
  await expect(firstVideo.getByText('Vídeo de exemplo 1 #exemplo')).toBeHidden()
  await firstVideo.getByText('ver legenda e motivo').click()
  await expect(firstVideo.getByText('Vídeo de exemplo 1 #exemplo')).toBeVisible()
  await expect(firstVideo.getByText('Por que conta: a legenda de exemplo cita a marca (hipótese)')).toBeVisible()

  const leftOut = ugc.locator('details').filter({ hasText: 'Marca A (exemplo): 4 vídeos fora da contagem' })
  await expect(leftOut.getByText('1 da conta da própria marca')).toBeHidden()
  await leftOut.getByText('Marca A (exemplo): 4 vídeos fora da contagem').click()
  for (const cause of [
    '1 da conta da própria marca',
    '1 da conta de outra marca estudada',
    '1 não fala da marca',
    '1 em que não dá para saber',
  ]) {
    await expect(leftOut.getByText(cause)).toBeVisible()
  }

  const frequency = creators.locator('#criadores-frequencia')
  await expectText(
    frequency,
    `Em ${LAST_MONTH}, a Marca A (exemplo) teve pelo menos 1 vídeo de terceiros no Brasil, 1 no exterior e 1 com país não confirmado.`,
  )
  for (const group of ['Brasil', 'Exterior', 'País não confirmado']) {
    const board = frequency.getByRole('table', { name: `Vídeos de terceiros por mês: ${group}` })
    await expect(board.getByRole('columnheader', { name: LAST_MONTH })).toBeVisible()
  }
  const brazil = frequency.getByRole('table', { name: BRAZIL_BY_MONTH })
  await expect(rowOf(brazil, 'Marca A').getByRole('cell')).toHaveText([
    'nenhum achado',
    'nenhum achado',
    'nenhum achado',
    'nenhum achado',
    'nenhum achado',
    /pelo menos 1\s*1 conta/,
    /pelo menos 1\s*1 conta/,
  ])
  await expectText(frequency, 'Mais 1 vídeo de 24/12 fica fora dos meses')
  await expectText(frequency, 'Sem busca salva: Marca D (exemplo).')

  const repeat = creators.locator('#criadores-repetem')
  await expectText(repeat, '1 criador fez mais de um vídeo sobre a mesma marca nas buscas salvas.')
  const repeatRow = rowOf(repeat.getByRole('table', { name: REPEAT_TABLE }), REPEATED_CREATOR)
  await expect(repeatRow.getByRole('cell')).toHaveText([
    'Marca A (exemplo)',
    'nenhum achado',
    'nenhum achado',
    'nenhum achado',
    'nenhum achado',
    'nenhum achado',
    'pelo menos 1',
    'pelo menos 2',
    '2 no Brasil, 1 com país não confirmado',
  ])
  expect(errors).toEqual([])
})

test('without brand searches the creators chapter says so and keeps the web reading collapsed', async ({
  page,
  request,
}) => {
  const errors = watchConsoleErrors(page)
  const { projectId } = await createTiktokProjectViaApi(request, 'pages')

  await openRound(page, projectId)

  const creators = chapterOf(page, 'Criadores')
  await expectText(creators, THIRD_PARTY_VIDEOS_SENTENCE)
  const ugc = creators.locator('#criadores-ugc')
  await expectText(ugc, UGC_NOT_SEARCHED)
  const table = ugc.getByRole('table', { name: UGC_TABLE })
  await expect(table.getByRole('rowheader')).toHaveCount(6)
  await expect(table.getByText(BRAND_NOT_SEARCHED)).toHaveCount(6)
  await expect(rowOf(table, 'Otter.ai').getByRole('rowheader')).toContainText(UNCONFIRMED)
  await expect(rowOf(table, 'Fireflies.ai').getByRole('rowheader')).toContainText(UNCONFIRMED)
  await expect(rowOf(table, 'Fathom').getByRole('rowheader')).toContainText(NOT_FOUND_ACCOUNT)
  await expectText(creators.locator('#criadores-frequencia'), UGC_NOT_SEARCHED)
  await expect(creators.locator('#criadores-repetem')).toHaveCount(0)

  const background = creators.locator('#criadores-fora')
  await expect(background.getByText(OUTSIDE_TIKTOK_CRITERIA)).toBeVisible()
  await expect(background).not.toHaveAttribute('open')
  await expect(background.locator('#criadores-reais')).toBeHidden()
  await creators.getByRole('button', { name: 'Lido fora do TikTok', exact: true }).click()
  await expect(background).toHaveAttribute('open')
  await expect(background.locator('#criadores-reais')).toBeVisible()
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
  const creators = chapterOf(page, 'Criadores')
  await expect(creators.locator('#criadores-reais')).toBeVisible()
  await expect(creators.locator('#criadores-ugc')).toHaveCount(0)
  await expect(creators.locator('#criadores-fora')).toHaveCount(0)
  await expect(page.getByText(COMPETITORS_WEB_DETAILS)).toHaveCount(0)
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
