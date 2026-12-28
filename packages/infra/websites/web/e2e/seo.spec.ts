import { expect, test } from '@playwright/test'
import { SEO_DEMO_COMPETITORS } from '../../../http/scripts/seed-demo-seo'
import {
  approveCompetitorsViaApi,
  createProjectViaApi,
  saveCompetitorsViaApi,
  saveSeoRoundViaApi,
} from '@e2e/helpers/project-api'
import {
  expectPanelAboveBar,
  findResearchPanel,
  findStep,
  measureInPlace,
} from '@e2e/helpers/research-panel'
import { openSeoTab, SEO_TAB_LABELS, seoTabBar } from '@e2e/helpers/seo-tabs'
import { returnToWindow } from '@e2e/helpers/window'

const COMPETITOR_TAB_NAME = 'Fireflies.ai'
const NO_IMAGE_KINDS_TAB_NAME = 'tl;dv'
const STUCK_BAR_MAX_TOP = 1

test('sem rodada o prompt fica no topo das abas com a barra fixa; o agente grava a rodada pela API, o card passa para a Pesquisa avançada e a Visão geral, uma aba e uma janela de detalhe abrem', async ({
  page,
  request,
}) => {
  const project = await createProjectViaApi(request)
  await saveCompetitorsViaApi(
    request,
    project.id,
    SEO_DEMO_COMPETITORS.map(({ name, role }) => ({ name, role })),
  )
  await approveCompetitorsViaApi(request, project.id)

  await page.goto(`/projects/${project.id}/channels/seo`)
  await expect(page.getByRole('heading', { name: 'SEO', level: 1, exact: true })).toBeVisible()
  const start = findResearchPanel(page)
  const step = findStep(page, '1 · Coletar e analisar')
  await expect(seoTabBar(page).getByRole('link', { name: 'Calendário', exact: true })).toHaveAttribute('aria-current', 'page')
  await expect(start).toBeInViewport()
  await expect(step).toHaveAttribute('data-estado', 'not-done')
  const calendarBox = await measureInPlace(page)
  await expectPanelAboveBar(page, calendarBox, seoTabBar(page))

  await openSeoTab(page, 'Pesquisa avançada')
  await expect(start).toBeVisible()
  await expect(page.getByText('Nenhuma pesquisa avançada de SEO gravada ainda.')).toBeVisible()
  await expectPanelAboveBar(page, calendarBox, seoTabBar(page))
  const originalViewport = page.viewportSize()!
  await page.setViewportSize({ width: 600, height: 900 })
  expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBe(0)
  const measureOverflow = () => start.evaluate((element) => element.scrollWidth - element.clientWidth)
  expect(await measureOverflow()).toBe(0)
  await start.getByText('Ver prompt', { exact: true }).click()
  await expect(start.locator('details')).toHaveAttribute('open', '')
  expect(await measureOverflow()).toBe(0)
  await start.getByText('Ver prompt', { exact: true }).click()
  await page.setViewportSize(originalViewport)
  await start.getByRole('button', { name: 'Copiar prompt' }).click()
  const prompt = await page.evaluate(() => navigator.clipboard.readText())
  expect(prompt).toContain(`/projects/${project.id}/seo/rounds`)

  await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight))
  await expect(start).not.toBeInViewport()
  for (const label of SEO_TAB_LABELS) {
    await expect(seoTabBar(page).getByRole('link', { name: label, exact: true })).toBeInViewport({ ratio: 1 })
  }
  await expect.poll(async () => (await seoTabBar(page).boundingBox())?.y).toBeLessThan(STUCK_BAR_MAX_TOP)
  const barBox = await seoTabBar(page).boundingBox()
  const titleBox = await page.getByRole('heading', { name: 'Pesquisa avançada', level: 2, exact: true }).boundingBox()
  expect(titleBox!.y).toBeGreaterThanOrEqual(barBox!.y + barBox!.height)

  await page.getByRole('link', { name: 'Ver o prompt da coleta no topo desta tela' }).click()
  await expect(start.getByRole('heading', { name: '1 · Coletar e analisar', level: 3 })).toBeInViewport({ ratio: 1 })
  await expect(start.getByRole('button', { name: 'Copiar prompt' })).toBeInViewport({ ratio: 1 })
  await expect(page).toHaveURL(`/projects/${project.id}/channels/seo/pesquisa-avancada#inicio-pesquisa-seo`)

  await saveSeoRoundViaApi(project.id)
  await page.reload()
  await returnToWindow(page)
  await expect(page).toHaveURL(`/projects/${project.id}/channels/seo/pesquisa-avancada#inicio-pesquisa-seo`)

  const tabs = page.getByRole('navigation', { name: 'Visão geral ou um concorrente' })
  await expect(tabs.getByRole('button', { name: 'Visão geral' })).toHaveAttribute('aria-pressed', 'true')
  await expect(tabs.getByRole('button')).toHaveCount(SEO_DEMO_COMPETITORS.length + 1)
  await expect(page.getByRole('heading', { name: 'Comparativo dos concorrentes', level: 3 })).toBeVisible()
  await expect(step).toHaveAttribute('data-estado', 'done')
  await expect(start.getByText('Não feito')).toHaveCount(0)
  const roundBox = await measureInPlace(page)
  await expectPanelAboveBar(page, roundBox, tabs)
  const roundPicker = page.getByRole('combobox', { name: 'Rodada' })
  const roundDate = page.locator('[data-secao="barra"]').getByText(/^Coletada em/)
  for (const width of [390, 600, 900, 1024]) {
    await page.setViewportSize({ width, height: 900 })
    await expect(roundPicker).toBeVisible()
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)
    expect(overflow, `${width} px`).toBe(0)
    const pickerBox = (await roundPicker.boundingBox())!
    expect(pickerBox.x + pickerBox.width, `${width} px`).toBeLessThanOrEqual(width)
    expect((await roundDate.boundingBox())!.y, `${width} px`).toBeGreaterThanOrEqual(pickerBox.y + pickerBox.height)
  }
  await page.setViewportSize({ width: 600, height: 900 })
  expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBe(0)
  expect(await measureOverflow()).toBe(0)
  await start.getByText('Ver prompt', { exact: true }).click()
  await expect(start.locator('details')).toHaveAttribute('open', '')
  expect(await measureOverflow()).toBe(0)
  await start.getByText('Ver prompt', { exact: true }).click()
  await page.setViewportSize(originalViewport)
  await expect(page.getByText('Nenhuma pesquisa avançada de SEO gravada ainda.')).toHaveCount(0)
  await openSeoTab(page, 'Calendário')
  await expect(page.getByText('Ainda não há calendário.')).toBeVisible()
  await expect(start).toHaveCount(0)
  await openSeoTab(page, 'Pesquisa avançada')

  await page.getByRole('button', { name: /^ver todas/ }).first().click()
  const comparisonsDialog = page.getByRole('dialog', { name: /^Comparações de / })
  await expect(comparisonsDialog).toBeVisible()
  await comparisonsDialog.getByRole('button', { name: 'Fechar' }).click()
  await expect(comparisonsDialog).toHaveCount(0)

  await tabs.getByRole('button', { name: COMPETITOR_TAB_NAME }).click()
  await expect(tabs.getByRole('button', { name: COMPETITOR_TAB_NAME })).toHaveAttribute('aria-pressed', 'true')
  await expect(page.getByRole('button', { name: 'voltar à visão geral' })).toBeVisible()

  const imagesSection = page.locator('section[data-secao="Imagens por post"]')
  const imageKinds = imagesSection.locator('[data-bloco="tipo-de-imagem"]')
  await expect(imagesSection.getByRole('heading', { name: 'Imagens por post', level: 3 })).toBeVisible()
  await expect(imageKinds.getByRole('heading', { name: 'Tipo de imagem', level: 4 })).toBeVisible()
  await expect(imageKinds.getByRole('listitem')).toHaveText(['captura da plataforma', 'ilustração'])
  await expect(imageKinds).toContainText('Amostra de 6 imagens em 2 posts')
  await expect(imageKinds.getByText('não coletado')).toHaveCount(0)

  await tabs.getByRole('button', { name: NO_IMAGE_KINDS_TAB_NAME }).click()
  await expect(tabs.getByRole('button', { name: NO_IMAGE_KINDS_TAB_NAME })).toHaveAttribute('aria-pressed', 'true')
  await expect(imageKinds.getByText('não coletado')).toBeVisible()
  await expect(imageKinds.getByRole('listitem')).toHaveCount(0)
  await tabs.getByRole('button', { name: COMPETITOR_TAB_NAME }).click()

  await page.getByRole('button', { name: /^\d+ exemplos?$/ }).first().click()
  const examplesDialog = page.getByRole('dialog', { name: new RegExp(`^Exemplos de .* em ${COMPETITOR_TAB_NAME.replace('.', '\\.')}$`) })
  await expect(examplesDialog).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(examplesDialog).toHaveCount(0)
})
