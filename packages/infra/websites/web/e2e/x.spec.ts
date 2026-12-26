import { expect, test, type APIRequestContext, type Page } from '@playwright/test'
import { API_URL } from '@e2e/helpers/project-api'
import { returnToWindow } from '@e2e/helpers/window'
import {
  createXProjectViaApi,
  createXRoundViaApi,
  readXViaApi,
  saveXCompetitorViaApi,
  X_COMPANY_NAMES,
} from '@e2e/helpers/x-rounds'
import { seedCompleteXRound } from '../../../http/scripts/x-demo/rounds'

const TABS_NAME = 'Visão geral, concorrentes ou criadores'
const [PILOT_NAME, NEXT_NAME] = X_COMPANY_NAMES
const PILOT_PATTERN = PILOT_NAME.replace(/[()]/g, '\\$&')
const PILOT_KEY = `competitor/${encodeURIComponent(PILOT_NAME)}`
const INDICATOR_KEY = /competitor\/|creators\/|ind:|medianInteractions|bestPresence/
const CHANGE = /\((≈ )?[+−]/
const VISIBLE_POSTS = 8
const EXPANDED_POSTS = 18

type Indicator = { key: string; value: number | null }

type Proof = { kind: string; key?: string; url?: string }

type Synthesis = { conclusions: { title: string; evidence: Proof[] }[] }

async function openXChannel(page: Page, projectId: string) {
  await page.goto(`/projects/${projectId}/channels/x`)
}

async function copyPrompt(page: Page, label = 'Copiar prompt') {
  await page.getByRole('button', { name: label }).first().click()
  return page.evaluate(() => navigator.clipboard.readText())
}

function tabsOf(page: Page) {
  return page.getByRole('navigation', { name: TABS_NAME })
}

async function openTab(page: Page, name: string) {
  await tabsOf(page).getByRole('button', { name }).click()
  const region = page.getByRole('region', { name, exact: true }).first()
  await expect(region).toBeVisible()
  return region
}

function readIndicators(request: APIRequestContext, projectId: string, roundId: string) {
  return readXViaApi<{ indicators: Indicator[] }>(
    request,
    `/projects/${projectId}/channels/x/rounds/${roundId}/indicators`,
  )
}

async function expandAllPosts(page: Page) {
  const posts = page.getByRole('list', { name: 'Posts abertos' }).locator(':scope > li')
  const more = page.getByRole('button', { name: /^ver mais \d+$/ })
  await expect(posts).toHaveCount(VISIBLE_POSTS)

  while ((await more.count()) > 0) {
    await more.click()
  }

  return posts
}

test('canal vazio com a lista aprovada copia o prompt que grava na rodada do projeto', async ({ page }) => {
  const projectId = await createXProjectViaApi()

  await openXChannel(page, projectId)

  await expect(page.getByRole('heading', { name: 'Comece pela pesquisa do X' })).toBeVisible()
  expect(await copyPrompt(page)).toContain(`/projects/${projectId}/channels/x/rounds`)
})

test('só o piloto gravado mostra o andamento, os dados dele e outro prompt', async ({ page, request }) => {
  const projectId = await createXProjectViaApi()
  await openXChannel(page, projectId)
  const startPrompt = await copyPrompt(page)

  await saveXCompetitorViaApi(request, await createXRoundViaApi(request, projectId, 'grok-bot'), 0)
  await page.reload()
  await returnToWindow(page)

  await expect(page.getByText(`1 de 6 gravado. Confira o ${PILOT_NAME} e copie o prompt para continuar.`)).toBeVisible()
  await expect(page.getByRole('alert')).toHaveCount(0)
  const continuePrompt = await copyPrompt(page)
  expect(continuePrompt).not.toBe(startPrompt)

  const tabs = page.getByRole('navigation', { name: TABS_NAME })
  await tabs.getByRole('button', { name: PILOT_NAME }).click()
  await expect(page.getByRole('region', { name: PILOT_NAME }).getByRole('heading', { level: 2 })).toBeVisible()
  await expect(page.getByRole('region', { name: PILOT_NAME }).locator(':scope > *')).toHaveCount(10)

  await tabs.getByRole('button', { name: NEXT_NAME }).click()
  await expect(page.getByText('Ainda não coletado: entra depois que você conferir o piloto')).toBeVisible()
})

test('a rodada completa mostra as 8 abas e os 9 blocos da visão geral e do concorrente', async ({ page }) => {
  const { projectId } = await seedCompleteXRound(API_URL, new Date())

  await openXChannel(page, projectId)

  const tabs = page.getByRole('navigation', { name: TABS_NAME })
  await expect(tabs.getByRole('button')).toHaveCount(X_COMPANY_NAMES.length + 2)
  await expect(page.locator('[data-secao="avisos"] > div > *')).toHaveCount(0)
  await expect(page.getByRole('region', { name: 'Visão geral', exact: true }).locator(':scope > *')).toHaveCount(9)

  await tabs.getByRole('button', { name: PILOT_NAME }).click()
  await expect(page.getByRole('region', { name: PILOT_NAME, exact: true }).locator(':scope > *')).toHaveCount(10)
})

test('seguidores, mediana e rendimento são os dos indicadores', async ({ page, request }) => {
  const { projectId, roundId } = await seedCompleteXRound(API_URL, new Date())
  const { indicators } = await readIndicators(request, projectId, roundId)
  const valueOf = (key: string) => indicators.find((indicator) => indicator.key === key)?.value as number
  const opening = indicators.find(
    ({ key, value }) => key.startsWith(`${PILOT_KEY}/group/opening/`) && key.endsWith('/yield') && value !== null,
  )!

  await openXChannel(page, projectId)
  await openTab(page, PILOT_NAME)

  for (const metric of ['followers', 'medianInteractions']) {
    const key = `${PILOT_KEY}/${metric}`
    const exact = valueOf(key).toLocaleString('pt-BR', { maximumFractionDigits: 1 })
    const approximate = valueOf(key)
      .toLocaleString('pt-BR', { notation: 'compact', maximumFractionDigits: 1 })
      .replace('\u00a0', ' ')
    await expect(page.locator(`[data-indicator="${key}"]`).first()).toHaveText(
      new RegExp(`^(${exact.replaceAll('.', '\\.')}|≈ ${approximate})(?![\\d.,])`),
    )
  }

  await expect(page.locator(`[data-indicator="${opening.key}"]`)).toContainText(
    `${opening.value!.toLocaleString('pt-BR', { minimumFractionDigits: 1, maximumFractionDigits: 1 })}×`,
  )
})

test('a célula da matriz abre tantas frases quanto o número e Esc devolve o foco', async ({ page }) => {
  const { projectId } = await seedCompleteXRound(API_URL, new Date())
  await openXChannel(page, projectId)

  const cell = page.getByRole('button', { name: new RegExp(`^.+ · ${PILOT_PATTERN}: [1-9]\\d*$`) }).first()
  const [title, count] = (await cell.getAttribute('aria-label'))!.split(': ')
  await cell.click()

  const dialog = page.getByRole('dialog', { name: title, exact: true })
  await expect(dialog.getByRole('list').first().locator(':scope > li')).toHaveCount(Number(count))

  await page.keyboard.press('Escape')
  await expect(dialog).toHaveCount(0)
  await expect(cell).toBeFocused()
})

test('a prova da visão geral abre a aba certa com o post aberto e em foco', async ({ page, request }) => {
  const { projectId, roundId } = await seedCompleteXRound(API_URL, new Date())
  const { synthesis } = await readXViaApi<{ synthesis: Synthesis }>(
    request,
    `/projects/${projectId}/channels/x/rounds/${roundId}`,
  )
  const conclusion = synthesis.conclusions.find(({ evidence }) => evidence.some(({ kind }) => kind === 'post'))!
  const proofIndex = conclusion.evidence.findIndex(({ kind }) => kind === 'post')
  const { url } = conclusion.evidence[proofIndex]

  await openXChannel(page, projectId)
  const card = page.getByRole('article', { name: conclusion.title, exact: true })
  await card.getByText('Posts, sinais e limite').click()
  await card.getByRole('list', { name: 'Provas' }).getByRole('button').nth(proofIndex).click()

  await expect(tabsOf(page).getByRole('button', { pressed: true })).not.toHaveAccessibleName('Visão geral')
  const details = page.getByRole('list', { name: 'Posts abertos' }).locator(`li:has(a[href="${url}"]) > details`)
  await expect(details).toBeFocused()
  await expect(details).toHaveAttribute('open', '')
  await expect(details).toBeInViewport()
})

test('a prova troca o corte do indicador e abre o post que estava escondido', async ({ page, request }) => {
  const { projectId, roundId } = await seedCompleteXRound(API_URL, new Date())
  const roundPath = `/projects/${projectId}/channels/x/rounds/${roundId}`
  const { indicators } = await readIndicators(request, projectId, roundId)
  const duration = indicators.find(
    ({ key, value }) => key.startsWith(`${PILOT_KEY}/group/duration/`) && key.endsWith('/yield') && value !== null,
  )!

  await openXChannel(page, projectId)
  await openTab(page, PILOT_NAME)
  const posts = await expandAllPosts(page)
  const totalPosts = await posts.count()
  const hiddenUrl = (await posts.last().getByRole('link', { name: 'Abrir no X' }).getAttribute('href'))!

  const { synthesis } = await readXViaApi<{ synthesis: Synthesis }>(request, roundPath)
  const [conclusion] = synthesis.conclusions
  conclusion.evidence = [
    { kind: 'indicator', key: duration.key },
    { kind: 'post', url: hiddenUrl },
  ]
  const rewritten = await request.put(`${API_URL}${roundPath}/synthesis`, { data: synthesis })
  expect(rewritten.ok(), await rewritten.text()).toBe(true)

  await page.reload()
  const clickProof = async (index: number) => {
    await openTab(page, 'Visão geral')
    const card = page.getByRole('article', { name: conclusion.title, exact: true })
    const proof = card.getByRole('list', { name: 'Provas' }).getByRole('button').nth(index)

    if (!(await proof.isVisible())) await card.getByText('Posts, sinais e limite').click()

    await proof.click()
  }

  await openTab(page, PILOT_NAME)
  await expect(page.getByRole('button', { name: 'Abertura', exact: true })).toHaveAttribute('aria-pressed', 'true')
  await clickProof(0)
  await expect(page.getByRole('button', { name: 'Duração', exact: true })).toHaveAttribute('aria-pressed', 'true')
  const indicator = page.locator(`[data-indicator="${duration.key}"]`)
  await expect(indicator).toBeFocused()
  await expect(indicator).toBeInViewport()

  await clickProof(1)
  await expect(posts).toHaveCount(totalPosts)
  const details = page.locator(`li:has(a[href="${hiddenUrl}"]) > details`)
  await expect(details).toBeFocused()
  await expect(details).toHaveAttribute('open', '')
  await expect(details).toBeInViewport()
})

test('nenhum detalhe fica sem texto e nenhuma chave de indicador aparece', async ({ page }) => {
  const { projectId } = await seedCompleteXRound(API_URL, new Date())
  await openXChannel(page, projectId)

  for (const name of ['Visão geral', ...X_COMPANY_NAMES, 'Criadores']) {
    await openTab(page, name)
    await expect(page.locator('details').first()).toBeAttached()
    const emptyDetails = await page.locator('details').evaluateAll((elements) =>
      (elements as HTMLDetailsElement[])
        .filter((details) => {
          details.open = true
          const summary = details.querySelector(':scope > summary')?.textContent ?? ''
          return (details.textContent ?? '').replace(summary, '').trim() === ''
        })
        .map((details) => details.textContent),
    )

    expect(emptyDetails, name).toEqual([])
    expect(await page.locator('body').innerText(), name).not.toMatch(INDICATOR_KEY)
  }
})

test('"ver mais 10" vai de 8 a 18 posts e o post de 5 meses mostra data, idade e posição', async ({ page }) => {
  const { projectId } = await seedCompleteXRound(API_URL, new Date())
  await openXChannel(page, projectId)
  await openTab(page, PILOT_NAME)

  const posts = page.getByRole('list', { name: 'Posts abertos' }).locator(':scope > li')
  await expect(posts).toHaveCount(VISIBLE_POSTS)
  await page.getByRole('button', { name: 'ver mais 10' }).click()
  await expect(posts).toHaveCount(EXPANDED_POSTS)

  const oldPost = posts.filter({ hasText: 'há 5 meses' }).first()
  await expect(oldPost).toContainText(/\d{2}\/\d{2}\/\d{4}/)
  await expect(oldPost).toContainText(/\dº do trimestre \d/)
})

test('a matriz de criadores filtra os cartões e "limpar filtro" devolve todos', async ({ page }) => {
  const { projectId } = await seedCompleteXRound(API_URL, new Date())
  await openXChannel(page, projectId)
  const creators = await openTab(page, 'Criadores')

  const cards = creators.getByRole('list', { name: 'Cartões de criadores' }).locator(':scope > li')
  await expect(cards.first()).toBeVisible()
  const total = await cards.count()
  const cell = creators.getByRole('button', { name: /^.+, .+: [1-9]\d*$/ }).first()
  const filtered = Number((await cell.getAttribute('aria-label'))!.split(': ').pop())
  expect(filtered).toBeLessThan(total)

  await cell.click()
  await expect(cell).toHaveAttribute('aria-pressed', 'true')
  await expect(cards).toHaveCount(filtered)

  await creators.getByRole('button', { name: 'limpar filtro' }).click()
  await expect(cards).toHaveCount(total)
})

test('a mudança aparece na segunda rodada e não aparece na primeira', async ({ page }) => {
  const { projectId, roundId } = await seedCompleteXRound(API_URL, new Date())
  await openXChannel(page, projectId)
  const region = await openTab(page, PILOT_NAME)
  const followers = page.locator(`[data-indicator="${PILOT_KEY}/followers"]`).first()
  await expect(followers).toContainText(CHANGE)

  const rounds = page.getByRole('combobox', { name: 'Rodada' })
  const values = await rounds.locator('option').evaluateAll((options) =>
    (options as HTMLOptionElement[]).map((option) => option.value),
  )
  expect(values).toHaveLength(2)
  await rounds.selectOption(values.find((value) => value !== roundId)!)

  await expect(rounds).not.toHaveValue(roundId)
  await expect(followers).toContainText(/\d/)
  await expect(region).not.toContainText(CHANGE)
})

test('o selo "parcial sem login" só some com uma coleta grok-bot', async ({ page, request }) => {
  const projectId = await createXProjectViaApi()
  const channel = page.locator(`a[href="/projects/${projectId}/channels/x"]`)
  const reloadRounds = async () => {
    const loaded = page.waitForResponse((response) => response.url().endsWith(`/${projectId}/channels/x/rounds`))
    await page.reload()
    await loaded
  }

  await openXChannel(page, projectId)
  await expect(channel).toContainText('parcial sem login')

  for (const tool of ['example', 'claude-code'] as const) {
    await saveXCompetitorViaApi(request, await createXRoundViaApi(request, projectId, tool), 0)
    await reloadRounds()
    await expect(page.getByRole('combobox', { name: 'Rodada' })).toBeVisible()
    await expect(channel).toContainText('parcial sem login')
  }

  await saveXCompetitorViaApi(request, await createXRoundViaApi(request, projectId, 'grok-bot'), 0)
  await reloadRounds()
  await expect(channel).toContainText('em coleta')
  await expect(channel).not.toContainText('parcial sem login')
})

test('abrir os posts de um grupo não parte palavras nas colunas de números', async ({ page }) => {
  await page.setViewportSize({ width: 900, height: 900 })
  const { projectId } = await seedCompleteXRound(API_URL, new Date())

  await openXChannel(page, projectId)
  const region = await openTab(page, PILOT_NAME)
  const table = region.getByRole('table').filter({ hasText: 'Rendimento' })
  await table.locator('details').evaluateAll((all) =>
    all.forEach((item) => {
      item.setAttribute('open', '')
      item.append(Object.assign(document.createElement('p'), { textContent: 'palavra '.repeat(80) }))
    }),
  )

  const brokenWords = await table.locator('td').evaluateAll((cells) =>
    cells.flatMap((cell) => {
      const walker = document.createTreeWalker(cell, NodeFilter.SHOW_TEXT)
      const broken: string[] = []

      for (let node = walker.nextNode(); node; node = walker.nextNode()) {
        for (const word of (node.textContent ?? '').matchAll(/\S+/g)) {
          const range = document.createRange()
          range.setStart(node, word.index)
          range.setEnd(node, word.index + word[0].length)
          const lines = new Set(Array.from(range.getClientRects(), (rect) => Math.round(rect.top)))
          if (lines.size > 1) broken.push(word[0])
        }
      }

      return broken
    }),
  )

  expect(await table.locator('td').count()).toBeGreaterThan(0)
  expect(brokenWords).toEqual([])
})

test('em 390 px nenhuma aba rola para o lado', async ({ page }) => {
  const { projectId } = await seedCompleteXRound(API_URL, new Date())
  await page.setViewportSize({ width: 390, height: 844 })
  await openXChannel(page, projectId)

  for (const name of ['Visão geral', ...X_COMPANY_NAMES, 'Criadores']) {
    await openTab(page, name)
    await page.waitForLoadState('networkidle')
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    )

    expect(overflow, name).toBeLessThanOrEqual(0)
  }
})

test('"Começar nova coleta" copia o prompt de início e guarda a rodada abandonada', async ({ page, request }) => {
  const projectId = await createXProjectViaApi()
  await openXChannel(page, projectId)
  const startPrompt = await copyPrompt(page)

  const abandoned = await createXRoundViaApi(request, projectId, 'grok-bot')
  await saveXCompetitorViaApi(request, abandoned, 0)
  await page.reload()
  await expect(page.getByText('A coleta parcial fica guardada. Nada é apagado.')).toBeVisible()
  const restartPrompt = await copyPrompt(page, 'Começar nova coleta')

  expect(restartPrompt).not.toBe(startPrompt)
  expect(restartPrompt).toContain('A anterior fica guardada, para comparar.')
  expect(restartPrompt).toContain('Abra a rodada: POST')
  expect(restartPrompt).toContain(`/projects/${projectId}/channels/x/rounds`)
  expect(restartPrompt).toContain(abandoned.roundId)

  await saveXCompetitorViaApi(request, await createXRoundViaApi(request, projectId, 'grok-bot'), 0)
  await page.reload()
  const options = page.getByRole('combobox', { name: 'Rodada' }).locator('option')
  await expect(options).toHaveCount(2)
  await expect(options.and(page.locator(`[value="${abandoned.roundId}"]`))).toHaveCount(1)
})
