import { execFile } from 'node:child_process'
import { fileURLToPath } from 'node:url'
import { promisify } from 'node:util'
import { expect, test, type APIRequestContext, type Locator, type Page } from '@playwright/test'
import {
  API_URL,
  approveCompetitorsViaApi,
  createProjectViaApi,
  saveCompetitorsViaApi,
  saveDocumentViaApi,
} from '@e2e/helpers/project-api'
import {
  expectPanelAboveBar,
  expectPromptCopied,
  expectResearchLocked,
  expectStepsStacked,
  findStep,
  measureInPlace,
} from '@e2e/helpers/research-panel'
import { uniqueName } from '@e2e/helpers/unique-name'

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
const NARROW_BAR_HEIGHT = 96
const NARROW_VIEWPORTS = [
  { width: 600, height: 900 },
  { width: 390, height: 844 },
]
const COMPETITOR_NAMES = ['Oficina Aurora', 'Pedal Certo']
const COLLECTION_DOCUMENT_TITLE = 'Reddit apendice-coleta'
const PARTIAL_COLLECTION = 'Coleta parcial do Reddit: 2 buscas inventadas, o teto de páginas acabou'
const COMPLETE_COLLECTION = 'Coleta completa do Reddit: 5 buscas inventadas'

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
  return page.getByRole('navigation', { name: 'Capítulos da pesquisa' })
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

function saveCollection(request: APIRequestContext, projectId: string, description: string) {
  return saveDocumentViaApi(request, projectId, {
    title: COLLECTION_DOCUMENT_TITLE,
    description,
    body: 'Coleta inventada pelo e2e.',
  })
}

function stepsOf(page: Page) {
  const collectionStep = findStep(page, '1 · Coletar')
  const analysisStep = findStep(page, '2 · Analisar')

  return {
    collectionStep,
    analysisStep,
    collectionCopy: { step: collectionStep, copyLabel: 'Copiar prompt da coleta', promptLabel: 'Prompt da coleta' },
    analysisCopy: { step: analysisStep, copyLabel: 'Copiar prompt da análise', promptLabel: 'Prompt da análise' },
  }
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

test('o link do resumo da cobertura leva à parte em aberto, com foco e abaixo da barra', async ({ page, request }) => {
  const project = await createProjectWithResearch(request)
  await openAdvancedResearch(page, project.id)
  const coverage = page.getByRole('region', { name: 'Cobertura', exact: true })
  const openPart = page.locator('#aberto-p01')

  await coverage.locator('a[href="#aberto-p01"]').click()

  await expect(page).toHaveURL(`${redditPath(project.id, 'pesquisa-avancada')}#aberto-p01`)
  await expect(openPart).toBeFocused()
  await expectSectionUnderBar(openPart)
})

for (const viewport of NARROW_VIEWPORTS) {
  test(`em ${viewport.width} px a barra fica presa no topo, não cobre o título e a página não rola para o lado`, async ({
    page,
    request,
  }) => {
    await page.setViewportSize(viewport)
    const project = await createProjectWithResearch(request)
    await openAdvancedResearch(page, project.id)
    const coverage = page.getByRole('region', { name: 'Cobertura', exact: true })

    await partsBar(page).getByRole('link', { name: 'Cobertura', exact: true }).click()
    await expect.poll(async () => Math.round((await coverage.boundingBox())!.y)).toBeLessThanOrEqual(NARROW_BAR_HEIGHT)

    const barBox = (await partsBar(page).locator('..').boundingBox())!
    const headingBox = (await coverage.getByRole('heading').first().boundingBox())!
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)
    expect(Math.abs(barBox.y)).toBeLessThanOrEqual(1)
    expect(Math.round(barBox.height)).toBeLessThanOrEqual(NARROW_BAR_HEIGHT)
    expect(headingBox.y).toBeGreaterThanOrEqual(barBox.y + barBox.height)
    expect(overflow).toBeLessThanOrEqual(0)
  })
}

test('abre a tela já na parte indicada no endereço e mostra essa parte abaixo da barra', async ({ page, request }) => {
  const project = await createProjectWithResearch(request)

  await page.goto(`${redditPath(project.id, 'pesquisa-avancada')}#cobertura`)

  await expect(reportHeading(page)).toBeAttached()
  await expectSectionUnderBar(page.getByRole('region', { name: 'Cobertura', exact: true }))
  await expect(partsBar(page)).toBeInViewport()
  await expectCurrentPart(page, 'Cobertura')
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

test('passa de bloqueada a completa e copia os dois prompts', async ({ page, request }) => {
  const project = await createProjectViaApi(request, { name: uniqueName('Oficina') })
  const promptParts = [project.name, project.id, API_URL, ...COMPETITOR_NAMES]
  const { collectionStep, analysisStep, collectionCopy, analysisCopy } = stepsOf(page)
  let emptyPanelBox: Awaited<ReturnType<typeof measureInPlace>>

  await page.goto(redditPath(project.id, 'pesquisa-avancada'))

  await test.step('bloqueada: sem lista de concorrentes e com a lista ainda não aprovada', async () => {
    await expectResearchLocked(page, project.id)

    await saveCompetitorsViaApi(
      request,
      project.id,
      COMPETITOR_NAMES.map((name) => ({ name, role: 'main' as const })),
    )
    await page.reload()
    await expectResearchLocked(page, project.id)
  })

  await test.step('sem pesquisa: a coleta é o próximo passo e a análise fica bloqueada', async () => {
    await approveCompetitorsViaApi(request, project.id)
    await page.reload()

    await expect(collectionStep).toHaveAttribute('data-estado', 'not-done')
    await expect(collectionStep).toContainText('Próximo passo')
    await expect(collectionStep).toContainText('O Reddit pede que programas não leiam o site')
    await expect(analysisStep).toHaveAttribute('data-estado', 'blocked')
    await expect(analysisStep.getByRole('button')).toHaveCount(0)
    await expect(partsBar(page)).toHaveCount(0)
    await expectPromptCopied(page, collectionCopy, [...promptParts, 'Você vai preparar e fazer a coleta do Reddit'])
    emptyPanelBox = await measureInPlace(page)
  })

  await test.step('coleta parcial: libera a análise sem tirar os cards do lugar', async () => {
    await saveCollection(request, project.id, PARTIAL_COLLECTION)
    await page.reload()

    await expect(collectionStep).toHaveAttribute('data-estado', 'partial')
    await expect(analysisStep).toHaveAttribute('data-estado', 'not-done')
    await expect(analysisStep).toContainText('Próximo passo')
    await expectPromptCopied(page, analysisCopy, [...promptParts, 'Você vai analisar o que já foi coletado do Reddit'])
    await page.reload()
    await measureInPlace(page, emptyPanelBox)
  })

  await test.step('com a pesquisa gravada: os cards ficam acima da barra de partes', async () => {
    await importResearch(project.id)
    await page.reload()

    await expect(reportHeading(page)).toBeVisible()
    await expect(collectionStep).toHaveAttribute('data-estado', 'partial')
    await expect(analysisStep).toHaveAttribute('data-estado', 'done')
    await expectPanelAboveBar(page, emptyPanelBox, partsBar(page))
  })

  await test.step('coleta mais nova que a pesquisa: o passo 2 volta a ser o próximo', async () => {
    await saveCollection(request, project.id, COMPLETE_COLLECTION)
    await page.reload()

    await expect(reportHeading(page)).toBeVisible()
    await expect(collectionStep).toHaveAttribute('data-estado', 'done')
    await expect(analysisStep).toHaveAttribute('data-estado', 'outdated')
    await expect(analysisStep).toContainText('Próximo passo')
    await measureInPlace(page, emptyPanelBox)
  })

  await test.step('tela estreita: os dois cards empilham e o painel não transborda', async () => {
    await page.reload()
    await expect(reportHeading(page)).toBeVisible()
    await expectStepsStacked(page)
  })
})

test('mostra os dois passos feitos na pesquisa gravada sem coleta', async ({ page, request }) => {
  const project = await createProjectViaApi(request, { name: uniqueName('Oficina') })
  await saveCompetitorsViaApi(
    request,
    project.id,
    COMPETITOR_NAMES.map((name) => ({ name, role: 'main' as const })),
  )
  await approveCompetitorsViaApi(request, project.id)
  await importResearch(project.id)
  const { collectionStep, analysisStep, collectionCopy } = stepsOf(page)

  await openAdvancedResearch(page, project.id)

  await expect(collectionStep).toHaveAttribute('data-estado', 'done')
  await expect(analysisStep).toHaveAttribute('data-estado', 'done')
  await expect(collectionStep).not.toContainText('Próximo passo')
  await expect(analysisStep).not.toContainText('Próximo passo')
  await expect(collectionStep.getByText('A pesquisa gravada não tem coleta registrada neste app.')).toBeVisible()
  await expect(collectionStep.getByRole('button', { name: collectionCopy.copyLabel, exact: true })).toBeVisible()
  await expect(analysisStep.getByRole('button')).toHaveCount(0)
  const panelBox = await measureInPlace(page)
  await expectPanelAboveBar(page, panelBox, partsBar(page))
})
