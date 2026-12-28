import { expect, test, type APIRequestContext, type Locator, type Page } from '@playwright/test'
import { API_URL, createProjectViaApi, saveChannelViaApi, type ChannelAnalysisInput } from '@e2e/helpers/project-api'
import {
  createTiktokProjectViaApi,
  expandEverything,
  findHorizontalOverflows,
  readTiktokRoundViaApi,
  tiktokRoundsPath,
  watchConsoleErrors,
} from '@e2e/helpers/tiktok-rounds'
import {
  expectPanelAboveBar,
  expectStepsStacked,
  findResearchPanel,
  findStep,
  measureInPlace,
} from '@e2e/helpers/research-panel'

const EMPTY_TEXT = 'Nenhuma pesquisa avançada do TikTok gravada ainda.'
const SCRIPT_STEP = '1 · Salvar as páginas'
const ANALYSIS_STEP = '2 · Analisar'
const RATIONALE = 'Dois concorrentes publicam vídeo toda semana.'
const CHAPTERS = ['Resumo', 'Mercado', 'Clientes', 'Concorrentes', 'Canal', 'Conteúdo', 'Criadores', 'Oportunidades']
const WIDTHS = [1280, 1024, 768]
const SCREEN_HEIGHT = 800
const NOT_FOUND_OPENING = 'não achado nas páginas abertas'
const COPY_NEW_SCRIPT = 'Copiar o roteiro inteiro (51 itens)'
const COPY_OLD_SCRIPT = 'Copiar o roteiro inteiro (33 consultas)'
const NEW_SCRIPT_TOGGLE = /Roteiro dos 51 itens/
const OLD_SCRIPT_TOGGLE = /Roteiro das 33 consultas/
const NEW_ROUND_SCRIPT_TOGGLE = /Roteiro da rodada nova \(51 itens\)/

function chapterOf(page: Page, name: string) {
  return page.getByRole('region', { name, exact: true })
}

async function openTiktok(page: Page, projectId: string, query = '') {
  await page.goto(`/projects/${projectId}/channels/tiktok${query}`)
}

async function expectText(scope: Locator, text: string) {
  await expect(scope.getByText(text).first()).toBeVisible()
}

async function openInitialResearchTab(page: Page) {
  await page.getByRole('navigation', { name: 'Abas do TikTok' }).getByRole('link', { name: 'Pesquisa inicial' }).click()
}

function readClipboard(page: Page) {
  return page.evaluate(() => navigator.clipboard.readText())
}

async function writeRound(request: APIRequestContext, projectId: string, data: object) {
  const written = await request.post(`${API_URL}${tiktokRoundsPath(projectId)}`, { data })

  expect(written.ok(), await written.text()).toBe(true)
  return ((await written.json()) as { id: string }).id
}

async function boxOf(locator: Locator) {
  const box = await locator.boundingBox()

  expect(box).not.toBeNull()
  return box!
}

const analysis: ChannelAnalysisInput = {
  score: 7,
  rationale: RATIONALE,
  bestContent: { type: 'Demonstração curta', evidence: 'Vídeos mais vistos dos perfis.', basis: 'fact' },
  findings: [],
}

test('a project without initial research reaches the script from the sidebar', async ({ page, request }) => {
  const project = await createProjectViaApi(request)

  await page.goto(`/projects/${project.id}`)
  await page.getByRole('complementary').getByRole('link', { name: /TikTok/ }).click()

  await expect(page).toHaveURL(`/projects/${project.id}/channels/tiktok/pesquisa-avancada`)
  await expect(page.getByRole('heading', { name: 'TikTok', level: 1 })).toBeVisible()
  await expect(page.getByText(EMPTY_TEXT)).toBeVisible()
  await expect(page.getByRole('navigation', { name: 'Capítulos da pesquisa' })).toHaveCount(0)
  await expect(page.getByRole('button', { name: COPY_NEW_SCRIPT })).toHaveCount(0)
  await page.getByRole('button', { name: NEW_SCRIPT_TOGGLE }).click()
  await expect(page.getByRole('button', { name: COPY_NEW_SCRIPT })).toBeVisible()
  await expect(page.getByText('Roteiro feito para a categoria de reuniões.')).toBeVisible()
  await expect(page.getByRole('button', { name: /^Modelo do item/ })).toHaveCount(51)
  await openInitialResearchTab(page)
  await expect(page.getByText('Este canal ainda não foi coletado.')).toBeVisible()
})

test('a project with initial research shows the score only in its tab', async ({ page, request }) => {
  const project = await createProjectViaApi(request)
  await saveChannelViaApi(request, project.id, 'tiktok', analysis)
  const initialRequests: string[] = []
  page.on('request', (sent) => {
    const isInitialResearch = new URL(sent.url()).pathname.endsWith('/channels/tiktok')
    if (sent.resourceType() === 'fetch' && isInitialResearch) initialRequests.push(sent.url())
  })

  await openTiktok(page, project.id)

  await expect(findStep(page, ANALYSIS_STEP)).toBeVisible()
  expect(initialRequests).toEqual([])
  await expect(page.getByText(RATIONALE)).toHaveCount(0)
  await expect(page.getByText(/^Coletado /)).toHaveCount(0)

  await openInitialResearchTab(page)

  await expect(page.getByLabel('Nota 7 de 10')).toBeVisible()
  await expect(page.getByText(RATIONALE)).toBeVisible()
  await expect(page.getByText(/^Coletado /)).toHaveCount(1)
  await expect(page.getByText(/^Coletado /)).toBeVisible()
  await expect(page.getByRole('region', { name: 'Pesquisa inicial' })).toHaveCount(0)
  expect(initialRequests.length).toBeGreaterThan(0)
})

test('the initial research tab never scrolls the page sideways on a phone', async ({ page, request }) => {
  const project = await createProjectViaApi(request)
  await saveChannelViaApi(request, project.id, 'tiktok', analysis)
  await page.setViewportSize({ width: 390, height: SCREEN_HEIGHT })

  await page.goto(`/projects/${project.id}/channels/tiktok/pesquisa-inicial`)

  await expect(page.getByText(RATIONALE)).toBeVisible()
  expect((await boxOf(page.getByText(RATIONALE))).width).toBeGreaterThan(150)
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth)).toBe(true)
})

test('copying the prompt confirms it and takes the project with it', async ({ page, request }) => {
  const project = await createProjectViaApi(request)

  await page.goto(`/projects/${project.id}/channels/tiktok`)
  const start = findStep(page, ANALYSIS_STEP)
  await start.getByRole('button', { name: 'Copiar prompt' }).click()

  await expect(start.getByRole('button', { name: 'Copiado' })).toBeVisible()
  expect(await page.evaluate(() => navigator.clipboard.readText())).toContain(project.id)
})

test('a project without a round has the two steps side by side over the closed script', async ({ page, request }) => {
  const errors = watchConsoleErrors(page)
  const project = await createProjectViaApi(request)
  await saveChannelViaApi(request, project.id, 'tiktok', analysis)
  await page.setViewportSize({ width: 1280, height: SCREEN_HEIGHT })

  await openTiktok(page, project.id)

  const scriptStep = findStep(page, SCRIPT_STEP)
  const analysisStep = findStep(page, ANALYSIS_STEP)
  await expect(analysisStep).toBeVisible()
  await expect(page.getByRole('combobox', { name: 'Rodada' })).toHaveCount(0)
  await expect(chapterOf(page, 'Resumo')).toHaveCount(0)
  expect(Math.round((await boxOf(scriptStep)).y)).toBe(Math.round((await boxOf(analysisStep)).y))
  expect((await boxOf(findResearchPanel(page))).y).toBeLessThan(250)

  await scriptStep.getByRole('button', { name: 'Ver o roteiro' }).click()
  await expect(page.getByRole('button', { name: COPY_NEW_SCRIPT })).toBeInViewport()

  await analysisStep.getByText('Ver prompt', { exact: true }).click()
  await expect(analysisStep.getByLabel('Prompt da análise')).toContainText(tiktokRoundsPath(project.id))
  await analysisStep.getByRole('button', { name: 'Copiar prompt' }).click()
  expect(await page.evaluate(() => navigator.clipboard.readText())).toContain(tiktokRoundsPath(project.id))
  expect(errors).toEqual([])
})

test('the steps stay in the same place, up to 225 px, before and after the research', async ({ page, request }) => {
  const project = await createProjectViaApi(request)
  await openTiktok(page, project.id)
  await expect(page.getByText(EMPTY_TEXT)).toBeVisible()
  const emptyBox = await measureInPlace(page)

  await saveChannelViaApi(request, project.id, 'tiktok', analysis)
  const source = await createTiktokProjectViaApi(request, 'partial')
  const { data } = await readTiktokRoundViaApi(request, source.projectId, source.rounds[0].id)
  await writeRound(request, project.id, data)
  await page.reload()
  await expect(chapterOf(page, 'Resumo')).toBeVisible()
  await expect(page.getByText(EMPTY_TEXT)).toHaveCount(0)

  await expectPanelAboveBar(page, emptyBox, page.getByRole('navigation', { name: 'Capítulos da pesquisa' }))
  await expectStepsStacked(page)
})

test('the failure to read the rounds starts where the steps start', async ({ page, request }) => {
  const project = await createProjectViaApi(request)
  await openTiktok(page, project.id)
  await expect(page.getByText(EMPTY_TEXT)).toBeVisible()
  const stepsBox = await boxOf(findResearchPanel(page))

  await page.route('**/channels/tiktok/rounds', (route) => route.abort())
  await page.reload()

  const failure = page.getByRole('alert')
  await expect(failure).toContainText('Não foi possível carregar a pesquisa do TikTok.')
  expect(Math.abs((await boxOf(failure)).y - stepsBox.y)).toBeLessThanOrEqual(1)
})

test('the script is copied, the round is written by the API and the screen reads it', async ({ page, request }) => {
  const errors = watchConsoleErrors(page)
  const project = await createProjectViaApi(request)
  await saveChannelViaApi(request, project.id, 'tiktok', analysis)
  await openTiktok(page, project.id)
  await page.getByRole('button', { name: NEW_SCRIPT_TOGGLE }).click()
  await page.getByRole('button', { name: COPY_NEW_SCRIPT }).click()
  expect(await readClipboard(page)).toContain('Buscas de marca')

  const source = await createTiktokProjectViaApi(request, 'complete')
  const { data } = await readTiktokRoundViaApi(request, source.projectId, source.rounds[0].id)
  await writeRound(request, project.id, data)
  await page.reload()

  await expect(chapterOf(page, 'Resumo')).toBeVisible()
  await expect(page.getByText(EMPTY_TEXT)).toHaveCount(0)
  await expectText(chapterOf(page, 'Resumo'), data.summary.conclusions[0].text)

  const pagesSource = await createTiktokProjectViaApi(request, 'pages')
  const pages = await readTiktokRoundViaApi(request, pagesSource.projectId, pagesSource.rounds[0].id)
  await openTiktok(page, project.id, `?round=${await writeRound(request, project.id, pages.data)}`)

  await expectText(chapterOf(page, 'Resumo'), pages.data.summary.conclusions[0].text)
  await expect(page.getByRole('button', { name: OLD_SCRIPT_TOGGLE })).toHaveCount(0)
  await expect(page.getByRole('button', { name: NEW_ROUND_SCRIPT_TOGGLE })).toHaveCount(0)
  await page.getByRole('button', { name: NEW_SCRIPT_TOGGLE }).click()
  await page.getByRole('button', { name: COPY_NEW_SCRIPT }).click()
  expect(await readClipboard(page)).toContain('Buscas de marca')

  await openTiktok(page, project.id, `?round=${await writeRound(request, project.id, data)}`)

  await expectText(chapterOf(page, 'Resumo'), '29 de 33')
  await expect(page.getByRole('button', { name: NEW_SCRIPT_TOGGLE })).toHaveCount(0)
  await page.getByRole('button', { name: OLD_SCRIPT_TOGGLE }).click()
  await page.getByRole('button', { name: COPY_OLD_SCRIPT }).click()
  expect(await readClipboard(page)).toContain('Biblioteca Comercial')
  await page.getByRole('button', { name: OLD_SCRIPT_TOGGLE }).click()

  await page.getByRole('button', { name: NEW_ROUND_SCRIPT_TOGGLE }).click()
  await expect(page.getByRole('button', { name: /^Modelo do item/ })).toHaveCount(51)
  await page.getByRole('button', { name: COPY_NEW_SCRIPT }).click()
  expect(await readClipboard(page)).toContain('Buscas de marca')
  await page.getByRole('button', { name: 'Copiar o prompt da rodada nova' }).click()
  const prompt = await readClipboard(page)
  expect(prompt).toContain(tiktokRoundsPath(project.id))
  expect(prompt).toContain('Pasta das páginas salvas')
  expect(errors).toEqual([])
})

test('a complete round shows the eight chapters with the data the API returns', async ({ page, request }) => {
  const errors = watchConsoleErrors(page)
  const { projectId, rounds } = await createTiktokProjectViaApi(request, 'complete')
  const round = await readTiktokRoundViaApi(request, projectId, rounds[0].id)
  const { data } = round
  expect({ status: round.status, done: round.done, total: round.total }).toEqual({
    status: 'complete',
    done: 29,
    total: 33,
  })

  await openTiktok(page, projectId)

  const openings = [
    data.summary.opening,
    data.market.opening,
    data.customers.opening,
    data.competitors.opening,
    data.channel.opening,
    data.content.opening,
    data.creators.opening,
    data.opportunities.opening,
  ]
  for (const [index, name] of CHAPTERS.entries()) {
    const chapter = chapterOf(page, name)
    await expect(chapter).toBeVisible()
    const opening = openings[index]
    if (!opening) continue

    await expectText(chapter, opening.question)
    await expectText(chapter, opening.answers.brazil)
    await expectText(chapter, opening.answers.abroad)
  }
  await expectText(chapterOf(page, 'Resumo'), '29 de 33')
  for (const conclusion of data.summary.conclusions) {
    await expectText(chapterOf(page, 'Resumo'), conclusion.text)
  }
  await expectText(chapterOf(page, 'Mercado'), data.market.sizes[0].value)
  await expectText(chapterOf(page, 'Clientes'), data.customers.points[0].summary)
  for (const sheet of data.competitors.sheets) {
    await expectText(chapterOf(page, 'Concorrentes'), sheet.name)
  }
  await expectText(chapterOf(page, 'Canal'), data.channel.measures[0].finding)
  await expect(chapterOf(page, 'Canal').getByLabel('Nota 4 de 10')).toHaveCount(0)
  await expectText(chapterOf(page, 'Conteúdo'), data.content.ads[0].sheet.theme.text)
  await expectText(chapterOf(page, 'Criadores'), data.creators.real.find((creator) => creator.confirmed)!.handle!)
  for (const tiktokTest of data.opportunities.tests) {
    await expectText(chapterOf(page, 'Oportunidades'), tiktokTest.title)
  }
  await openInitialResearchTab(page)
  await expect(page.getByLabel('Nota 4 de 10')).toBeVisible()
  expect(errors).toEqual([])
})

test('the top navigation stays on screen and takes to each chapter', async ({ page, request }) => {
  const errors = watchConsoleErrors(page)
  const { projectId } = await createTiktokProjectViaApi(request, 'complete')
  await page.setViewportSize({ width: 1280, height: SCREEN_HEIGHT })
  await openTiktok(page, projectId)
  const navigation = page.getByRole('navigation', { name: 'Capítulos da pesquisa' })
  await expect(navigation.getByRole('button')).toHaveText(CHAPTERS)

  for (const name of [...CHAPTERS].reverse()) {
    const button = navigation.getByRole('button', { name, exact: true })
    await button.click()

    await expect.poll(async () => Math.abs((await boxOf(chapterOf(page, name))).y - 64)).toBeLessThan(40)
    await expect(button).toHaveAttribute('aria-current', 'true')
    expect((await boxOf(navigation)).y).toBeLessThan(2)
  }
  expect(errors).toEqual([])
})

test('with a round the prompt block is small, on top, and copies the prompt', async ({ page, request }) => {
  const errors = watchConsoleErrors(page)
  const { projectId } = await createTiktokProjectViaApi(request, 'complete')
  await page.setViewportSize({ width: 1280, height: SCREEN_HEIGHT })
  await openTiktok(page, projectId)

  const start = findStep(page, ANALYSIS_STEP)
  await start.getByText('Ver prompt', { exact: true }).click()
  await expect(start.getByText(/para uma nova rodada/)).toBeVisible()
  await start.getByText('Ver prompt', { exact: true }).click()
  const startBox = await boxOf(findResearchPanel(page))
  expect(startBox.y).toBeLessThan(250)
  expect(startBox.y).toBeLessThan((await boxOf(chapterOf(page, 'Resumo'))).y)
  await start.getByRole('button', { name: 'Copiar prompt' }).click()

  await expect(start.getByRole('button', { name: 'Copiado' })).toBeVisible()
  expect(await page.evaluate(() => navigator.clipboard.readText())).toContain(tiktokRoundsPath(projectId))
  expect(errors).toEqual([])
})

test('a partial round says what is missing and why', async ({ page, request }) => {
  const errors = watchConsoleErrors(page)
  const { projectId, rounds } = await createTiktokProjectViaApi(request, 'partial')
  const round = await readTiktokRoundViaApi(request, projectId, rounds[0].id)
  expect({ status: round.status, done: round.done, total: round.total }).toEqual({
    status: 'partial',
    done: 13,
    total: 33,
  })

  await openTiktok(page, projectId)

  const step = findStep(page, ANALYSIS_STEP)
  await step.getByText('Ver prompt', { exact: true }).click()
  await expect(step.getByText(new RegExp(`faltam ${round.missingQueries.length} consultas`))).toBeVisible()
  await expectText(chapterOf(page, 'Resumo'), '13 de 33')
  await expectText(chapterOf(page, 'Resumo'), `Consultas que faltam: ${round.missingQueries.join(', ')}`)
  await expectText(chapterOf(page, 'Criadores'), 'sem conta de anunciante')
  await expectText(chapterOf(page, 'Conteúdo'), round.data.content.readings.abroad.cannotConclude)
  for (const name of CHAPTERS) {
    await expect(chapterOf(page, name)).toBeVisible()
  }
  await expandEverything(page)
  expect(errors).toEqual([])
})

test('the edge round shows what was not found, what was reused and the two prices', async ({ page, request }) => {
  const errors = watchConsoleErrors(page)
  const { projectId, rounds } = await createTiktokProjectViaApi(request, 'edgeCases')
  const round = await readTiktokRoundViaApi(request, projectId, rounds[0].id)
  expect({ status: round.status, done: round.done, total: round.total }).toEqual({
    status: 'complete',
    done: 25,
    total: 33,
  })

  await openTiktok(page, projectId)

  await expectText(chapterOf(page, 'Mercado'), NOT_FOUND_OPENING)
  await expectText(chapterOf(page, 'Resumo'), round.data.summary.explanation!)
  await expectText(chapterOf(page, 'Resumo'), 'Formato: carrossel')
  for (const name of CHAPTERS) {
    await expect(chapterOf(page, name)).toBeVisible()
  }
  await expandEverything(page)
  await expectText(chapterOf(page, 'Mercado'), 'reaproveitado')
  await expectText(chapterOf(page, 'Concorrentes'), 'por 10 dólares')
  await expectText(chapterOf(page, 'Concorrentes'), 'por 18 dólares')
  expect(errors).toEqual([])
})

test('the address chooses the round, and so does the selector', async ({ page, request }) => {
  const errors = watchConsoleErrors(page)
  const { projectId, rounds } = await createTiktokProjectViaApi(request, 'twoRounds')
  const [latest, previous] = rounds
  const coverage = chapterOf(page, 'Resumo').getByRole('region', { name: 'Quanto foi coletado' })
  const selector = page.getByRole('combobox', { name: 'Rodada' })

  await openTiktok(page, projectId)
  await expect(coverage).toBeVisible()
  await expect(selector).toHaveValue(latest.id)

  await openTiktok(page, projectId, `?round=${previous.id}`)
  await expect(selector).toHaveValue(previous.id)
  const previousRound = await readTiktokRoundViaApi(request, projectId, previous.id)
  const latestRound = await readTiktokRoundViaApi(request, projectId, latest.id)
  const newConclusion = latestRound.data.summary.conclusions[previousRound.data.summary.conclusions.length]
  await expectText(chapterOf(page, 'Resumo'), previousRound.data.summary.conclusions[0].text)
  await expect(chapterOf(page, 'Resumo').getByText(newConclusion.text)).toHaveCount(0)

  await selector.selectOption(latest.id)
  await expect(page).toHaveURL(new RegExp(`\\?round=${latest.id}$`))
  await expectText(chapterOf(page, 'Resumo'), newConclusion.text)
  expect(errors).toEqual([])
})

test('a round that does not exist offers the latest one', async ({ page, request }) => {
  const { projectId, rounds } = await createTiktokProjectViaApi(request, 'complete')
  await openTiktok(page, projectId, '?round=inexistente')

  await expect(page.getByRole('alert')).toContainText('Esta rodada não existe.')
  await page.getByRole('button', { name: 'Abrir a mais recente' }).click()

  await expect(page).toHaveURL(`/projects/${projectId}/channels/tiktok/pesquisa-avancada`)
  await expect(page.getByRole('combobox', { name: 'Rodada' })).toHaveValue(rounds[0].id)
  await expect(chapterOf(page, 'Resumo')).toBeVisible()
})

test('a round that fails to load is loaded on the next try', async ({ page, request }) => {
  const { projectId } = await createTiktokProjectViaApi(request, 'complete')
  const roundRoute = '**/channels/tiktok/rounds/*'
  await page.route(roundRoute, (route) => route.abort())
  await openTiktok(page, projectId)
  await expect(page.getByRole('alert')).toContainText('Não foi possível carregar esta rodada.')

  await page.unroute(roundRoute)
  await page.getByRole('button', { name: 'Tentar de novo' }).click()

  await expect(chapterOf(page, 'Resumo')).toBeVisible()
  await expect(page.getByRole('alert')).toHaveCount(0)
})

for (const variant of ['complete', 'partial', 'edgeCases'] as const) {
  test(`the ${variant} round never scrolls the page sideways`, async ({ page, request }) => {
    const { projectId } = await createTiktokProjectViaApi(request, variant)

    for (const width of WIDTHS) {
      await page.setViewportSize({ width, height: SCREEN_HEIGHT })
      await openTiktok(page, projectId)
      await expect(chapterOf(page, 'Oportunidades')).toBeVisible()
      expect(await findHorizontalOverflows(page), `${width}px fechado`).toEqual([])

      await expandEverything(page)
      expect(await findHorizontalOverflows(page), `${width}px aberto`).toEqual([])
    }
  })
}

test('the source of every table row is reachable without scrolling the table', async ({ page, request }) => {
  const { projectId } = await createTiktokProjectViaApi(request, 'complete')

  for (const width of WIDTHS) {
    await page.setViewportSize({ width, height: SCREEN_HEIGHT })
    await openTiktok(page, projectId)
    const sources = page.getByRole('button', { name: /^Fonte d[eo] / })
    await expect(sources.first()).toBeVisible()

    const clipped = await sources.evaluateAll((buttons) =>
      buttons
        .filter((button) => {
          const table = button.closest('table')
          const frame = table?.closest('.overflow-x-auto') ?? table?.parentElement
          return !frame || button.getBoundingClientRect().right > frame.getBoundingClientRect().right
        })
        .map((button) => button.getAttribute('aria-label')),
    )
    expect(clipped, `${width}px`).toEqual([])
  }
})

test('the payment rule column stays readable at tablet widths', async ({ page, request }) => {
  const { projectId } = await createTiktokProjectViaApi(request, 'complete')

  for (const width of WIDTHS) {
    await page.setViewportSize({ width, height: SCREEN_HEIGHT })
    await openTiktok(page, projectId)
    const rule = chapterOf(page, 'Criadores')
      .getByRole('table', { name: 'Quanto se paga: Exterior' })
      .getByRole('columnheader', { name: 'Regra' })

    expect((await boxOf(rule)).width, `${width}px`).toBeGreaterThan(200)
  }
})

test('a profile handle is never broken in the middle', async ({ page, request }) => {
  const { projectId } = await createTiktokProjectViaApi(request, 'complete')

  for (const width of WIDTHS) {
    await page.setViewportSize({ width, height: SCREEN_HEIGHT })
    await openTiktok(page, projectId)
    const handles = chapterOf(page, 'Criadores').getByRole('table', { name: 'Criadores' }).getByText(/^@[\w.]+$/)
    await expect(handles.first()).toBeVisible()

    const broken = await handles.evaluateAll((elements) =>
      elements
        .filter((element) => {
          const range = document.createRange()
          range.selectNodeContents(element)
          return range.getClientRects().length > 1
        })
        .map((element) => element.textContent),
    )
    expect(broken, `${width}px`).toEqual([])
  }
})
