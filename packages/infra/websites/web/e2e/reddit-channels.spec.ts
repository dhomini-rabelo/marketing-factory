import { execFile } from 'node:child_process'
import { fileURLToPath } from 'node:url'
import { promisify } from 'node:util'
import { expect, test, type APIRequestContext, type Locator, type Page } from '@playwright/test'
import { API_URL, createProjectViaApi } from '@e2e/helpers/project-api'

const run = promisify(execFile)
const HTTP_FOLDER = fileURLToPath(new URL('../../../http/', import.meta.url))
const FIXTURE_FOLDER = `${HTTP_FOLDER}scripts/fixtures/reddit`
const REPORT_TITLE = 'Agendas para oficinas de bicicleta: o que descobrimos'
const SOURCES_APPENDIX = 'Apêndice: fontes e trechos lidos'
const PRICES_APPENDIX = 'Apêndice: preços vistos nas páginas'
const EMPTY_MESSAGE = 'Nenhuma pesquisa avançada do Reddit gravada ainda.'
const ERROR_MESSAGE = 'Não foi possível carregar a pesquisa avançada.'
const STICKY_BAR_HEIGHT = 48
const ACTIVATION_OFFSET = 96
const WHEEL_TO_END = 100_000

async function createProjectWithResearch(request: APIRequestContext) {
  const project = await createProjectViaApi(request)
  await importResearch(project.id)
  return project
}

async function importResearch(projectId: string) {
  const { stdout } = await run(
    'node_modules/.bin/tsx',
    ['scripts/load-reddit-research.ts', FIXTURE_FOLDER, projectId],
    { cwd: HTTP_FOLDER, env: { ...process.env, API_URL } },
  )
  expect(stdout).toContain('Pesquisa do Reddit gravada: 5 documentos')
}

function redditPath(projectId: string, tab: '' | 'pesquisa-avancada' | 'pesquisa-inicial' = '') {
  const root = `/projects/${projectId}/channels/reddit`
  return tab ? `${root}/${tab}` : root
}

function sidebarOf(page: Page) {
  return page.getByRole('complementary')
}

async function sidebarHrefs(page: Page): Promise<string[]> {
  const links = sidebarOf(page).getByRole('link')
  return links.evaluateAll((elements) => elements.map((element) => element.getAttribute('href') ?? ''))
}

function redditTab(page: Page, label: 'Pesquisa inicial' | 'Pesquisa avançada') {
  return page.getByRole('navigation', { name: 'Abas do Reddit' }).getByRole('link', { name: label, exact: true })
}

function partsBar(page: Page) {
  return page.getByRole('navigation', { name: 'Partes da pesquisa' })
}

function reportHeading(page: Page) {
  return page.getByRole('heading', { name: REPORT_TITLE, level: 2 })
}

async function openAdvancedResearch(page: Page, projectId: string) {
  await page.goto(redditPath(projectId, 'pesquisa-avancada'))
  await expect(reportHeading(page)).toBeVisible()
}

async function wheelToSection(page: Page, section: Locator) {
  const box = (await section.boundingBox())!
  await page.mouse.move(700, 400)
  await page.mouse.wheel(0, box.y - STICKY_BAR_HEIGHT - 16)
}

async function expectCurrentPart(page: Page, name: string) {
  await expect(partsBar(page).locator('[aria-current="true"]')).toHaveText(name)
}

async function expectSectionUnderBar(section: Locator) {
  await expect
    .poll(async () => {
      const top = (await section.boundingBox())!.y
      return top >= STICKY_BAR_HEIGHT && top <= ACTIVATION_OFFSET
    })
    .toBe(true)
}

test('entra pela barra lateral, abre a pesquisa avançada e continua na aba ao recarregar', async ({
  page,
  request,
}) => {
  const project = await createProjectViaApi(request)
  await page.goto(`/projects/${project.id}`)
  const sidebar = sidebarOf(page)
  await expect(sidebar.getByText('sem coleta', { exact: true })).toHaveCount(7)
  const hrefsBefore = await sidebarHrefs(page)
  expect(hrefsBefore.filter((href) => href.includes('/channels/reddit'))).toEqual([redditPath(project.id)])
  await importResearch(project.id)

  const redditLink = sidebar.getByRole('link', { name: /Reddit/ })
  await redditLink.click()
  await expect(page).toHaveURL(redditPath(project.id, 'pesquisa-avancada'))
  await expect(redditTab(page, 'Pesquisa avançada')).toHaveAttribute('aria-current', 'page')
  await expect(redditLink).toHaveAttribute('aria-current', 'page')
  await expect.poll(() => sidebarHrefs(page)).toEqual(hrefsBefore)

  await redditTab(page, 'Pesquisa inicial').click()
  await expect(page).toHaveURL(redditPath(project.id, 'pesquisa-inicial'))
  await expect(redditTab(page, 'Pesquisa inicial')).toHaveAttribute('aria-current', 'page')

  await redditTab(page, 'Pesquisa avançada').click()
  await expect(page).toHaveURL(redditPath(project.id, 'pesquisa-avancada'))
  await expect(page.getByRole('heading', { name: 'Reddit', level: 1, exact: true })).toBeVisible()
  await expect(reportHeading(page)).toBeVisible()
  await expect(page.getByText('2 partes', { exact: true })).toBeVisible()
  await expect(page.getByText('3 padrões analisados', { exact: true })).toBeVisible()
  await expect(page.getByText('4 perguntas sem resposta', { exact: true })).toBeVisible()
  await expect(redditLink).toHaveAttribute('aria-current', 'page')
  await expect.poll(() => sidebarHrefs(page)).toEqual(hrefsBefore)

  await page.reload()
  await expect(page).toHaveURL(redditPath(project.id, 'pesquisa-avancada'))
  await expect(redditTab(page, 'Pesquisa avançada')).toHaveAttribute('aria-current', 'page')
  await expect(reportHeading(page)).toBeVisible()
  await expect(redditLink).toHaveAttribute('aria-current', 'page')
  await expect.poll(() => sidebarHrefs(page)).toEqual(hrefsBefore)
})

test('marca na barra de partes a seção à vista, no fim da página e ao clicar num item', async ({ page, request }) => {
  const project = await createProjectWithResearch(request)
  await openAdvancedResearch(page, project.id)
  const bar = partsBar(page)
  const synthesis = page.getByRole('region', { name: 'Síntese do mercado' })
  const firstPart = page.getByRole('region', { name: /^parte 01/ })
  const secondPart = page.getByRole('region', { name: /^parte 02/ })
  const coverage = page.getByRole('region', { name: 'Cobertura', exact: true })
  const appendices = page.getByRole('region', { name: 'Apêndices', exact: true })

  await expect
    .poll(() => bar.getByRole('link').evaluateAll((links) => links.map((link) => link.getAttribute('href'))))
    .toEqual(['#sintese', '#p01', '#p02', '#cobertura', '#apendices'])
  await expectCurrentPart(page, 'Síntese')

  await wheelToSection(page, firstPart)
  await expectCurrentPart(page, 'Público')
  await expect(bar).toBeInViewport()

  await wheelToSection(page, secondPart)
  await expect(bar.locator('a[href="#p02"]')).toHaveAttribute('aria-current', 'true')

  await wheelToSection(page, coverage)
  await expectCurrentPart(page, 'Cobertura')

  await page.mouse.wheel(0, WHEEL_TO_END)
  await expectCurrentPart(page, 'Apêndices')
  await expect(appendices).toBeInViewport()

  await wheelToSection(page, synthesis)
  await expectCurrentPart(page, 'Síntese')

  await bar.getByRole('link', { name: 'Cobertura', exact: true }).click()
  await expectSectionUnderBar(coverage)
  await expectCurrentPart(page, 'Cobertura')

  await bar.getByRole('link', { name: 'Público', exact: true }).click()
  await expectSectionUnderBar(firstPart)
  await expectCurrentPart(page, 'Público')
  await expect(page).toHaveURL(redditPath(project.id, 'pesquisa-avancada'))
})

test('abre uma linha de tabela e um apêndice e segue os links até os apêndices', async ({ page, request }) => {
  const project = await createProjectWithResearch(request)
  await openAdvancedResearch(page, project.id)
  const firstPart = page.getByRole('region', { name: /^parte 01/ })

  const row = firstPart.getByRole('button', { name: 'Ficha de Mecânico solo' })
  const hiddenCell = firstPart.getByText('Testa de graça por uma semana')
  await expect(row).toHaveAttribute('aria-expanded', 'false')
  await expect(hiddenCell).toHaveCount(0)
  await row.click()
  await expect(row).toHaveAttribute('aria-expanded', 'true')
  await expect(hiddenCell).toBeVisible()

  const prices = page.getByRole('button', { name: PRICES_APPENDIX })
  const pricesCell = page.getByRole('cell', { name: 'Oficina cheia' })
  await expect(prices).toHaveAttribute('aria-expanded', 'false')
  await prices.click()
  await expect(prices).toHaveAttribute('aria-expanded', 'true')
  await expect(pricesCell).toBeVisible()
  await prices.click()
  await expect(prices).toHaveAttribute('aria-expanded', 'false')
  await expect(pricesCell).toHaveCount(0)

  const sources = page.getByRole('button', { name: SOURCES_APPENDIX })
  const sourcesLink = firstPart.getByRole('link', { name: 'fontes', exact: true })
  await sourcesLink.scrollIntoViewIfNeeded()
  await expect(sources).not.toBeInViewport()
  await sourcesLink.click()
  await expect(sources).toHaveAttribute('aria-expanded', 'true')
  await expect(sources).toBeInViewport()
  await expect(page.getByText('Os trechos abaixo sustentam o padrão de')).toBeVisible()

  await page.getByRole('link', { name: 'outro apêndice', exact: true }).click()
  await expect(prices).toHaveAttribute('aria-expanded', 'true')
  await expect(prices).toBeInViewport()
  await expect(pricesCell).toBeVisible()
  await expect(page).toHaveURL(redditPath(project.id, 'pesquisa-avancada'))
})

test('mostra o estado vazio no projeto sem a pesquisa gravada', async ({ page, request }) => {
  const project = await createProjectViaApi(request)
  await page.goto(`/projects/${project.id}`)
  const redditLink = sidebarOf(page).getByRole('link', { name: /Reddit/ })
  await redditLink.click()

  await expect(page.getByText(EMPTY_MESSAGE)).toBeVisible()
  await expect(partsBar(page)).toHaveCount(0)
  await expect(redditLink).toHaveAttribute('aria-current', 'page')

  await expect(page.getByRole('link', { name: 'Ver a pesquisa inicial' })).toHaveCount(0)

  await redditTab(page, 'Pesquisa inicial').click()
  await expect(page).toHaveURL(redditPath(project.id, 'pesquisa-inicial'))
  await expect(redditTab(page, 'Pesquisa inicial')).toHaveAttribute('aria-current', 'page')
})

test('avisa quando a pesquisa não carrega e recupera ao tentar de novo', async ({ page, request }) => {
  const project = await createProjectWithResearch(request)
  const documentsUrl = `${API_URL}/projects/${project.id}/documents`
  await page.route(documentsUrl, (route) => route.abort())

  await page.goto(redditPath(project.id, 'pesquisa-avancada'))
  await expect(page.getByRole('alert')).toContainText(ERROR_MESSAGE, { timeout: 15_000 })

  await page.unroute(documentsUrl)
  await page.getByRole('button', { name: 'Tentar de novo' }).click()
  await expect(reportHeading(page)).toBeVisible()
})
