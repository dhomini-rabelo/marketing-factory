import { expect, test, type APIRequestContext, type ElementHandle, type Locator, type Page } from '@playwright/test'
import { API_URL } from '@e2e/helpers/project-api'
import { returnToWindow } from '@e2e/helpers/window'
import {
  createXProjectViaApi,
  createXRoundViaApi,
  readXViaApi,
  saveAllXCompetitorsViaApi,
  saveXCompetitorViaApi,
  X_COMPANY_NAMES,
} from '@e2e/helpers/x-rounds'
import { seedCompleteXRound, seedPartialXRound } from '../../../http/scripts/x-demo/rounds'

const CHAPTERS_NAME = 'Capítulos da pesquisa'
const CHAPTER_NAMES = [
  'Visão geral',
  'O que falam',
  'Pessoas',
  'O que publicam',
  'Categoria',
  'Momentos',
  'Criadores',
  'Espaço vazio',
  'Empresas',
]
const COMPANY_PARTS = [
  /^O que falam/,
  /^Pessoas/,
  /^O que publica$/,
  /^Momentos/,
  /^Todos os posts/,
  /^Buscas e limites$/,
]
const OVERVIEW_PARTS = ['Conclusões', 'As empresas lado a lado', 'O público em três frases', 'O que foi lido']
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

function navOf(page: Page) {
  return page.getByRole('navigation', { name: CHAPTERS_NAME })
}

function chapterOf(page: Page, name: string) {
  return page.getByRole('region', { name, exact: true }).first()
}

async function openChapter(page: Page, name: string) {
  const item = navOf(page).getByRole('button', { name, exact: true })
  await item.click()
  await expect(item).toHaveAttribute('aria-current', 'true')
  return chapterOf(page, name)
}

function escapePattern(text: string) {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

async function openCompany(page: Page, name: string) {
  const chapter = await openChapter(page, 'Empresas')
  const option = chapter
    .getByRole('group', { name: 'Empresa', exact: true })
    // A vírgula de "nome, não lida" é texto só para leitor de tela, e o Chrome põe um espaço antes dela no nome.
    .getByRole('button', { name: new RegExp(`^${escapePattern(name)}\\s*(,|$)`) })
  await option.click()
  await expect(option).toHaveAttribute('aria-pressed', 'true')
  return chapter.getByRole('region', { name, exact: true })
}

async function openCompanyPart(company: Locator, name: RegExp) {
  const toggle = company.getByRole('button', { name }).and(company.locator('[aria-expanded]')).first()

  if ((await toggle.getAttribute('aria-expanded')) === 'false') await toggle.click()

  await expect(toggle).toHaveAttribute('aria-expanded', 'true')
}

function readIndicators(request: APIRequestContext, projectId: string, roundId: string) {
  return readXViaApi<{ indicators: Indicator[] }>(
    request,
    `/projects/${projectId}/channels/x/rounds/${roundId}/indicators`,
  )
}

function pageOverflow(page: Page) {
  return page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)
}

function measureBar(page: Page) {
  return navOf(page).evaluate((nav) => {
    const { top, bottom, height } = nav.parentElement!.getBoundingClientRect()
    return { top, bottom, height }
  })
}

async function waitForChapterScroll(chapter: Locator) {
  await expect
    .poll(() =>
      chapter.evaluate((section) => {
        const distance = section.getBoundingClientRect().top - parseFloat(getComputedStyle(section).scrollMarginTop)
        const isAtBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2
        return Math.abs(distance) <= 2 || isAtBottom
      }),
    )
    .toBe(true)
}

async function expectItemVisibleInNav(page: Page, name: string) {
  await expect
    .poll(() =>
      navOf(page)
        .getByRole('button', { name, exact: true })
        .evaluate((item) => {
          const own = item.getBoundingClientRect()
          const nav = item.parentElement!.getBoundingClientRect()
          return own.left >= nav.left - 1 && own.right <= Math.min(nav.right, window.innerWidth) + 1
        }),
    )
    .toBe(true)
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

  await expect(navOf(page).getByRole('button')).toHaveText(CHAPTER_NAMES)
  await expect(page.locator('p[data-secao="barra"]')).toContainText('1 de 6 empresas')

  const pilot = await openCompany(page, PILOT_NAME)
  for (const part of COMPANY_PARTS) {
    await expect(pilot.getByRole('button', { name: part }).and(pilot.locator('[aria-expanded]'))).toHaveCount(1)
  }

  const next = await openCompany(page, NEXT_NAME)
  await expect(next.getByText('Ainda não coletado: entra depois que você conferir o piloto')).toBeVisible()
  await expect(next.getByRole('button')).toHaveCount(0)
})

test('a rodada completa mostra os 9 capítulos, as partes da visão geral e as seis partes da empresa', async ({
  page,
}) => {
  const { projectId } = await seedCompleteXRound(API_URL, new Date())

  await openXChannel(page, projectId)

  await expect(navOf(page).getByRole('button')).toHaveText(CHAPTER_NAMES)
  await expect(page.locator('[data-secao="avisos"] > div > *')).toHaveCount(0)

  for (const name of CHAPTER_NAMES) {
    await expect(chapterOf(page, name).getByRole('heading', { level: 2, name, exact: true })).toBeVisible()
  }

  await expect(
    chapterOf(page, 'Visão geral').getByRole('navigation', { name: /^Partes:/ }).getByRole('button'),
  ).toHaveText(OVERVIEW_PARTS)

  const pilot = await openCompany(page, PILOT_NAME)
  for (const part of COMPANY_PARTS) {
    await expect(pilot.getByRole('button', { name: part }).and(pilot.locator('[aria-expanded]'))).toHaveCount(1)
  }
})

test('seguidores, mediana e rendimento são os dos indicadores', async ({ page, request }) => {
  const { projectId, roundId } = await seedCompleteXRound(API_URL, new Date())
  const { indicators } = await readIndicators(request, projectId, roundId)
  const valueOf = (key: string) => indicators.find((indicator) => indicator.key === key)?.value as number
  const opening = indicators.find(
    ({ key, value }) => key.startsWith(`${PILOT_KEY}/group/opening/`) && key.endsWith('/yield') && value !== null,
  )!

  await openXChannel(page, projectId)
  const pilot = await openCompany(page, PILOT_NAME)

  for (const metric of ['followers', 'medianInteractions']) {
    const key = `${PILOT_KEY}/${metric}`
    const exact = valueOf(key).toLocaleString('pt-BR', { maximumFractionDigits: 1 })
    const approximate = valueOf(key)
      .toLocaleString('pt-BR', { notation: 'compact', maximumFractionDigits: 1 })
      .replace('\u00a0', ' ')
    await expect(pilot.locator(`[data-indicator="${key}"]`).first()).toHaveText(
      new RegExp(`^(${exact.replaceAll('.', '\\.')}|≈ ${approximate})(?![\\d.,])`),
    )
  }

  await openCompanyPart(pilot, /^O que publica$/)
  await expect(pilot.locator(`[data-indicator="${opening.key}"]`)).toContainText(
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

test('a prova da visão geral leva ao capítulo Empresas com o post aberto e em foco', async ({ page, request }) => {
  const { projectId, roundId } = await seedCompleteXRound(API_URL, new Date())
  const roundPath = `/projects/${projectId}/channels/x/rounds/${roundId}`
  const { synthesis } = await readXViaApi<{ synthesis: Synthesis }>(request, roundPath)
  const [conclusion] = synthesis.conclusions
  const { url } = synthesis.conclusions.flatMap(({ evidence }) => evidence).find(({ kind }) => kind === 'post')!
  conclusion.evidence = [{ kind: 'post', url }]
  const rewritten = await request.put(`${API_URL}${roundPath}/synthesis`, { data: synthesis })
  expect(rewritten.ok(), await rewritten.text()).toBe(true)

  await openXChannel(page, projectId)
  const overview = chapterOf(page, 'Visão geral')
  await overview.getByRole('button', { name: 'Ver 1 prova', exact: true }).first().click()
  await overview.getByRole('list', { name: 'Provas' }).first().getByRole('button').click()

  await expect(navOf(page).getByRole('button', { name: 'Empresas' })).toHaveAttribute('aria-current', 'true')
  const details = chapterOf(page, 'Empresas')
    .getByRole('list', { name: 'Posts', exact: true })
    .locator(`li:has(a[href="${url}"]) > details`)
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
  let pilot = await openCompany(page, PILOT_NAME)
  await openCompanyPart(pilot, /^Todos os posts/)
  const posts = pilot.getByRole('list', { name: 'Posts', exact: true }).locator(':scope > li')
  await pilot.getByRole('button', { name: /^Ver todos os \d+$/ }).click()
  const totalPosts = await posts.count()
  const hiddenUrl = (await posts.last().locator('a', { hasText: 'Abrir no X' }).getAttribute('href'))!

  const { synthesis } = await readXViaApi<{ synthesis: Synthesis }>(request, roundPath)
  const [conclusion] = synthesis.conclusions
  conclusion.evidence = [
    { kind: 'indicator', key: duration.key },
    { kind: 'post', url: hiddenUrl },
  ]
  const rewritten = await request.put(`${API_URL}${roundPath}/synthesis`, { data: synthesis })
  expect(rewritten.ok(), await rewritten.text()).toBe(true)

  await page.reload()
  const overview = chapterOf(page, 'Visão geral')
  const clickProof = async (index: number) => {
    await openChapter(page, 'Visão geral')
    const proofs = overview.getByRole('list', { name: 'Provas' }).first().getByRole('button')

    if ((await proofs.count()) === 0) {
      await overview.getByRole('button', { name: 'Ver 2 provas', exact: true }).first().click()
    }

    await proofs.nth(index).click()
  }

  pilot = await openCompany(page, PILOT_NAME)
  await openCompanyPart(pilot, /^O que publica$/)
  await expect(pilot.getByRole('button', { name: 'Abertura', exact: true })).toHaveAttribute('aria-pressed', 'true')
  await clickProof(0)
  await expect(pilot.getByRole('button', { name: 'Duração', exact: true })).toHaveAttribute('aria-pressed', 'true')
  const indicator = pilot.locator(`[data-indicator="${duration.key}"]`)
  await expect(indicator).toBeFocused()
  await expect(indicator).toBeInViewport()

  await clickProof(1)
  await expect(posts).toHaveCount(totalPosts)
  const details = pilot.locator(`li:has(a[href="${hiddenUrl}"]) > details`).and(posts.locator(':scope > details'))
  await expect(details).toBeFocused()
  await expect(details).toHaveAttribute('open', '')
  await expect(details).toBeInViewport()
})

test('nenhum detalhe fica sem texto e nenhuma chave de indicador aparece', async ({ page }) => {
  test.setTimeout(120_000)
  const { projectId } = await seedCompleteXRound(API_URL, new Date())
  await openXChannel(page, projectId)

  await expect(navOf(page)).toBeVisible()

  for (const name of X_COMPANY_NAMES) {
    const company = await openCompany(page, name)
    for (const part of COMPANY_PARTS) await openCompanyPart(company, part)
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
  const pilot = await openCompany(page, PILOT_NAME)
  await openCompanyPart(pilot, /^O que publica$/)

  const posts = pilot.getByRole('list', { name: 'Posts abertos' }).locator(':scope > li')
  await expect(posts).toHaveCount(VISIBLE_POSTS)
  await pilot.getByRole('button', { name: 'ver mais 10' }).click()
  await expect(posts).toHaveCount(EXPANDED_POSTS)

  const oldPost = posts.filter({ hasText: 'há 5 meses' }).first()
  await expect(oldPost).toContainText(/\d{2}\/\d{2}\/\d{4}/)
  await expect(oldPost).toContainText(/\dº do trimestre \d/)
})

test('a matriz de criadores filtra os cartões e "limpar filtro" devolve todos', async ({ page }) => {
  const { projectId } = await seedCompleteXRound(API_URL, new Date())
  await openXChannel(page, projectId)
  const creators = await openChapter(page, 'Criadores')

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
  const region = await openCompany(page, PILOT_NAME)
  const followers = region.locator(`[data-indicator="${PILOT_KEY}/followers"]`).first()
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
  const region = await openCompany(page, PILOT_NAME)
  await openCompanyPart(region, /^O que publica$/)
  const table = region.getByRole('table').filter({ hasText: 'Rendimento' }).first()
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

test('em 390 px a página não rola para o lado, nem com as partes de cada empresa abertas', async ({ page }) => {
  test.setTimeout(120_000)
  const { projectId } = await seedCompleteXRound(API_URL, new Date())
  await page.setViewportSize({ width: 390, height: 844 })
  await openXChannel(page, projectId)

  for (const name of CHAPTER_NAMES) {
    await openChapter(page, name)
    await page.waitForLoadState('networkidle')
    expect(await pageOverflow(page), name).toBeLessThanOrEqual(0)
  }

  for (const name of X_COMPANY_NAMES) {
    const company = await openCompany(page, name)
    for (const part of COMPANY_PARTS) await openCompanyPart(company, part)
    expect(await pageOverflow(page), name).toBeLessThanOrEqual(0)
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

for (const viewport of [
  { width: 1440, height: 900 },
  { width: 1280, height: 800 },
  { width: 390, height: 844 },
]) {
  test(`em ${viewport.width} px a barra fica presa no topo e não cobre o título do capítulo`, async ({ page }) => {
    await page.setViewportSize(viewport)
    await page.emulateMedia({ reducedMotion: 'reduce' })
    const { projectId } = await seedCompleteXRound(API_URL, new Date())
    await openXChannel(page, projectId)

    for (const name of CHAPTER_NAMES) {
      const chapter = await openChapter(page, name)
      await waitForChapterScroll(chapter)
      const bar = await measureBar(page)
      const heading = (await chapter.getByRole('heading', { level: 2, name, exact: true }).boundingBox())!

      expect(Math.abs(bar.top), name).toBeLessThanOrEqual(1)
      expect(heading.y, name).toBeGreaterThanOrEqual(bar.bottom)
      await expectItemVisibleInNav(page, name)

      if (viewport.width === 390) expect(bar.height, name).toBeLessThan(96)
      else expect(Math.round(bar.height), name).toBeLessThanOrEqual(49)
    }

    expect(await pageOverflow(page)).toBeLessThanOrEqual(0)
  })
}

test('em 390 px a rolagem da página marca o capítulo atual e o deixa visível na barra', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  const { projectId } = await seedCompleteXRound(API_URL, new Date())
  await openXChannel(page, projectId)
  await expect(navOf(page)).toBeVisible()
  await page.waitForLoadState('networkidle')

  for (const name of [...CHAPTER_NAMES.slice(1), ...CHAPTER_NAMES.slice(0, -1).reverse()]) {
    await chapterOf(page, name).evaluate((section) => section.scrollIntoView({ block: 'start', behavior: 'instant' }))

    await expect(navOf(page).locator('[aria-current="true"]'), name).toHaveText(name)
    await expectItemVisibleInNav(page, name)
  }
})

test('a coleta parcial do tl;dv mostra o que foi lido e diz o que falta em cada capítulo', async ({ page }) => {
  const { projectId } = await seedPartialXRound(API_URL, new Date())
  await openXChannel(page, projectId)

  const overview = chapterOf(page, 'Visão geral')
  const others = X_COMPANY_NAMES.slice(1).join(', ')
  await expect(overview.getByText(`Ainda não lidas: ${others}`).first()).toBeVisible()

  const mentions = chapterOf(page, 'O que falam')
  const panorama = mentions.getByRole('table', { name: 'Panorama' })
  // textContent e não innerText: o cabeçalho sai em caixa alta só pelo CSS.
  const columns = await panorama.getByRole('columnheader').allTextContents()
  const cells = await panorama.getByRole('row', { name: new RegExp(escapePattern(PILOT_NAME)) }).locator('td').allTextContents()
  const counts = Object.fromEntries(columns.slice(1).map((title, index) => [title.trim(), cells[index].trim()]))
  expect(counts).toMatchObject({
    Menções: '36',
    Queixas: '7',
    Comparações: '12',
    'Pedidos e dúvidas': '3',
    Elogios: '7',
    'Só citam': '7',
  })
  await expect(mentions.getByText('Ainda não conferido').first()).toBeVisible()
  // A demonstração parcial só tem menções em português e em inglês. O gabarito de idiomas é o do dado real, não o dela.
  const language = mentions.getByRole('combobox', { name: 'Idioma' })
  await language.selectOption({ label: 'Português' })
  await expect(mentions.getByText('29 de 36 menções')).toBeVisible()
  await language.selectOption({ label: 'Outros' })
  await expect(mentions.getByText('0 de 36 menções')).toBeVisible()

  await expect(chapterOf(page, 'Pessoas').getByText(`A procura por pessoas de ${PILOT_NAME} ainda não começou.`)).toBeVisible()

  const posts = chapterOf(page, 'O que publicam')
  await expect(posts.getByRole('heading', { name: 'O que prometem' })).toBeVisible()
  await expect(posts.getByRole('heading', { name: 'O que rende' })).toHaveCount(0)

  await expect(chapterOf(page, 'Categoria')).toContainText('Ainda não lido')
  await expect(chapterOf(page, 'Criadores')).toContainText('Ainda não lido')
  await expect(chapterOf(page, 'Espaço vazio')).toContainText('Hoje há 1.')

  const selector = chapterOf(page, 'Empresas').getByRole('group', { name: 'Empresa', exact: true }).getByRole('button')
  await expect(selector).toHaveText(
    X_COMPANY_NAMES.map((name, index) => new RegExp(`^${escapePattern(name)},\\s*${index === 0 ? 'parcial' : 'não lida'}$`)),
  )
})

test('a rodada com 6 empresas conta as seis, sem lacuna de empresa', async ({ page, request }) => {
  const projectId = await createXProjectViaApi()
  await saveAllXCompetitorsViaApi(request, await createXRoundViaApi(request, projectId, 'grok-bot'))
  await openXChannel(page, projectId)

  await expect(page.locator('p[data-secao="barra"]')).toContainText('6 de 6 empresas')
  await expect(chapterOf(page, 'Visão geral').getByText(/Ainda não lidas/)).toHaveCount(0)

  const panorama = chapterOf(page, 'O que falam').getByRole('table', { name: 'Panorama' })
  await expect(panorama.locator('tbody th')).toHaveCount(X_COMPANY_NAMES.length)

  const selector = chapterOf(page, 'Empresas').getByRole('group', { name: 'Empresa', exact: true }).getByRole('button')
  await expect(selector).toHaveText(X_COMPANY_NAMES)

  for (const name of X_COMPANY_NAMES) {
    const company = await openCompany(page, name)
    await expect(company.getByRole('button', { name: /^Todos os posts \(\d+\)/ })).toBeVisible()
  }
})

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

test('toda prova com botão termina com um elemento focado e visível', async ({ page }) => {
  test.setTimeout(240_000)
  await page.emulateMedia({ reducedMotion: 'reduce' })
  const { projectId } = await seedCompleteXRound(API_URL, new Date())
  await openXChannel(page, projectId)
  await expect(navOf(page)).toBeVisible()
  await page.waitForLoadState('networkidle')

  const results = []

  for (const name of CHAPTER_NAMES.slice(0, -1)) {
    results.push(await findBrokenProofs(page, chapterOf(page, name), name))
  }

  for (const name of X_COMPANY_NAMES) {
    const company = await openCompany(page, name)
    for (const part of COMPANY_PARTS) await openCompanyPart(company, part)
    results.push(await findBrokenProofs(page, chapterOf(page, 'Empresas'), `Empresas, ${name}`))
  }

  expect(results.reduce((sum, { total }) => sum + total, 0)).toBeGreaterThan(0)
  expect(results.flatMap(({ broken }) => broken)).toEqual([])
})
