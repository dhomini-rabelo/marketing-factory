import { expect, test, type ElementHandle, type Locator, type Page } from '@playwright/test'
import { API_URL } from '@e2e/helpers/project-api'
import { X_COMPANY_NAMES } from '@e2e/helpers/x-rounds'
import {
  CHAPTER_NAMES,
  chapterOf,
  COMPANY_PARTS,
  navOf,
  openCompany,
  openCompanyPart,
  openXChannel,
} from '@e2e/helpers/x-screen'
import { seedCompleteXRound } from '../../../http/scripts/x-demo/rounds'

test.use({ trace: 'off' })
test.describe.configure({ timeout: 90_000 })

async function revealProofs(scope: Locator) {
  await scope.locator('details').evaluateAll((all) => all.forEach((item) => item.setAttribute('open', '')))
  const closed = scope.getByRole('button', { name: /^Ver \d+ provas?$/, expanded: false })

  while ((await closed.count()) > 0) await closed.first().click()

  await scope.locator('details').evaluateAll((all) => all.forEach((item) => item.setAttribute('open', '')))
}

function focusState(button: ElementHandle) {
  return button.evaluate((origin) => {
    const element = document.activeElement

    if (!element || element === document.body) return 'sem foco'
    if (element === origin) return 'o foco ficou no botão'

    const { top, bottom, width, height } = element.getBoundingClientRect()
    const bar = document.querySelector('p[data-secao="barra"]')!.parentElement!.getBoundingClientRect()
    const isDialog = element.closest('[role="dialog"], dialog') !== null
    const isShown = width > 0 && height > 0 && bottom > (isDialog ? 0 : bar.bottom) && top < window.innerHeight

    return isShown ? 'ok' : `foco fora da vista (${Math.round(top)} a ${Math.round(bottom)})`
  })
}

async function findBrokenProofs(page: Page, scope: Locator, label: string) {
  await revealProofs(scope)
  const buttons = await scope.locator('[aria-label="Provas"] button').elementHandles()
  const broken: string[] = []

  for (const button of buttons) {
    const text = (await button.textContent())?.slice(0, 80)
    const isThere = await button.isVisible()

    if (!isThere) {
      broken.push(`${label}: ${text}: sumiu antes do clique`)
      continue
    }

    await button.click()
    let state = await focusState(button)

    for (let attempt = 0; state !== 'ok' && attempt < 10; attempt += 1) {
      await page.waitForTimeout(100)
      state = await focusState(button)
    }

    if (state !== 'ok') broken.push(`${label}: ${text}: ${state}`)
    if ((await page.getByRole('dialog').count()) > 0) await page.keyboard.press('Escape')
  }

  return { total: buttons.length, broken }
}

async function openRoundForProofs(page: Page) {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  const { projectId } = await seedCompleteXRound(API_URL, new Date())
  await openXChannel(page, projectId)
  await expect(navOf(page)).toBeVisible()
  await page.waitForLoadState('networkidle')
}

for (const name of CHAPTER_NAMES.slice(0, -1)) {
  test(`toda prova com botão do capítulo ${name} termina com um elemento focado e visível`, async ({ page }) => {
    await openRoundForProofs(page)

    const { total, broken } = await findBrokenProofs(page, chapterOf(page, name), name)

    expect(total).toBeGreaterThan(0)
    expect(broken).toEqual([])
  })
}

for (const name of X_COMPANY_NAMES) {
  test(`toda prova com botão da empresa ${name} termina com um elemento focado e visível`, async ({ page }) => {
    await openRoundForProofs(page)
    const company = await openCompany(page, name)
    for (const part of COMPANY_PARTS) await openCompanyPart(company, part)

    const { total, broken } = await findBrokenProofs(page, chapterOf(page, 'Empresas'), `Empresas, ${name}`)

    expect(total).toBeGreaterThan(0)
    expect(broken).toEqual([])
  })
}
