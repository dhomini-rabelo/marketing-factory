import { expect, type Locator, type Page } from '@playwright/test'

export const PROMPT_PANEL_TITLE = 'Status da pesquisa e próximo passo'

export function findResearchPanel(page: Page): Locator {
  return page.getByRole('region', { name: PROMPT_PANEL_TITLE, exact: true })
}

export function findStep(page: Page, title: string): Locator {
  return findResearchPanel(page).getByRole('group', { name: title, exact: true })
}

export async function expectResearchLocked(page: Page, projectId: string) {
  const panel = findResearchPanel(page)

  await expect(panel).toContainText('Aprove a lista de concorrentes para liberar a pesquisa.')
  await expect(panel.getByRole('link', { name: 'Ir para Concorrentes' })).toHaveAttribute(
    'href',
    `/projects/${projectId}/competitors`,
  )
  await expect(panel.getByRole('group')).toHaveCount(0)
  await expect(panel.getByRole('button', { name: /Copiar/ })).toHaveCount(0)
}

type CopyPromptInput = {
  step: Locator
  copyLabel: string
  promptLabel: string
}

export async function expectPromptCopied(page: Page, input: CopyPromptInput, expectedParts: string[]) {
  const promptText = await input.step.getByLabel(input.promptLabel, { exact: true }).textContent()

  await page.evaluate(() => navigator.clipboard.writeText(''))
  await input.step.getByRole('button', { name: input.copyLabel, exact: true }).click()
  await expect.poll(() => page.evaluate(() => navigator.clipboard.readText())).toBe(promptText)

  for (const part of expectedParts) expect(promptText).toContain(part)
  expect(promptText).not.toContain('Cally')
}

const MAX_PANEL_HEIGHT = 225

export async function measureResearchPanel(page: Page) {
  await page.setViewportSize({ width: 1440, height: 900 })
  await expect(findResearchPanel(page).getByRole('group').first()).toBeVisible()
  await page.evaluate(async () => {
    await document.fonts.ready
    window.scrollTo(0, 0)
  })
  const box = await findResearchPanel(page).boundingBox()
  expect(box!.height).toBeLessThanOrEqual(MAX_PANEL_HEIGHT)

  return box!
}

type PanelBox = Awaited<ReturnType<typeof measureResearchPanel>>

export async function measureInPlace(page: Page, referenceBox?: PanelBox) {
  const viewport = page.viewportSize()!
  const box = await measureResearchPanel(page)
  if (referenceBox) expect(Math.abs(box.y - referenceBox.y)).toBeLessThanOrEqual(1)
  await page.setViewportSize(viewport)

  return box
}

export async function expectPanelAboveBar(page: Page, referenceBox: PanelBox, bar: Locator) {
  const viewport = page.viewportSize()!
  const box = await measureResearchPanel(page)
  expect(Math.abs(box.y - referenceBox.y)).toBeLessThanOrEqual(1)
  const barBox = await bar.boundingBox()
  expect(box.y + box.height).toBeLessThanOrEqual(barBox!.y)
  await page.setViewportSize(viewport)
}

export async function expectStepsStacked(page: Page) {
  await page.setViewportSize({ width: 600, height: 900 })
  const panel = findResearchPanel(page)
  const steps = panel.getByRole('group').filter({ has: page.getByRole('heading', { level: 3 }) })
  const firstBox = await steps.first().boundingBox()
  const lastBox = await steps.last().boundingBox()
  expect(lastBox!.y).toBeGreaterThanOrEqual(firstBox!.y + firstBox!.height)

  const measureOverflow = () => panel.evaluate((element) => element.scrollWidth - element.clientWidth)
  expect(await measureOverflow()).toBe(0)
  await panel.getByText('Ver prompt', { exact: true }).first().click()
  await expect(panel.locator('details').first()).toHaveAttribute('open', '')
  expect(await measureOverflow()).toBe(0)
}
