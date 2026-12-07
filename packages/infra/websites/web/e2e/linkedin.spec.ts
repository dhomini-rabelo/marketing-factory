import { expect, test, type APIRequestContext, type Locator, type Page } from '@playwright/test'
import {
  readLinkedinCompetitorFixtures,
  saveLinkedinFixturesViaApi,
  type LinkedinScenario,
} from '@e2e/helpers/linkedin-fixtures'
import { createProjectViaApi, saveChannelViaApi } from '@e2e/helpers/project-api'

const POST_URL_PREFIX = 'https://www.linkedin.com/feed/update/urn:li:activity:7000000000000000'
const SEAL_TEXT = 'Pesquisa avançada · Grok bot'
const TABS_NAME = 'Visão geral ou um concorrente'
const NOT_SHOWN = 'não aparece'
const VISIBLE_POSTS = 5
const ALFA_POST_COUNT = 10
const READING_KEYS = ['format', 'topics', 'frequency', 'tone', 'cta', 'topPost']
const READING_WITH_LINK = 5
const ALFA_TOP_POSTS = ['105', '108', '101', '109', '104']
const FIXTURES = readLinkedinCompetitorFixtures()

function postUrl(suffix: string): string {
  return `${POST_URL_PREFIX}${suffix}/`
}

async function createLinkedinProject(request: APIRequestContext, scenario: LinkedinScenario): Promise<string> {
  const project = await createProjectViaApi(request)
  await saveLinkedinFixturesViaApi(request, project.id, scenario)
  return project.id
}

async function openLinkedinPage(page: Page, projectId: string): Promise<void> {
  await page.goto(`/projects/${projectId}/channels/linkedin`)
  await expect(page.getByRole('heading', { name: /LinkedIn/, level: 1 })).toBeVisible()
}

async function openCompetitorTab(page: Page, competitorName: string): Promise<void> {
  const tab = page.getByRole('navigation', { name: TABS_NAME }).getByRole('button', { name: competitorName })
  await tab.click()
  await expect(tab).toHaveAttribute('aria-pressed', 'true')
}

function section(page: Page, title: string): Locator {
  return page.locator(`[data-secao="${title}"]`)
}

function postRow(page: Page, url: string): Locator {
  return section(page, 'Posts lidos').locator(`tr[data-post="${url}"]`)
}

function findCompetitorName(predicate: (posts: number, status: string) => boolean): string {
  const index = FIXTURES.competitorFiles.findIndex((file) => predicate(file.posts.length, file.status))
  expect(index).toBeGreaterThanOrEqual(0)
  return FIXTURES.competitors[index].name
}

test.describe.configure({ mode: 'serial' })

test.describe('linkedin channel page', () => {
  test('mostra nota, justificativa, selo com a data e o achado de formato com o trecho e o link do post', async ({
    page,
    request,
  }) => {
    const projectId = await createLinkedinProject(request, 'full')
    await openLinkedinPage(page, projectId)

    await expect(page.getByLabel('Nota 7 de 10')).toBeVisible()
    await expect(page.getByText(/^Canal de peso médio para o projeto\./)).toBeVisible()

    const heading = page.getByRole('heading', { name: /LinkedIn/, level: 1 })
    await expect(heading.getByText(SEAL_TEXT, { exact: true })).toBeVisible()
    await expect(page.getByText(/^Coletado /)).toBeVisible()

    const formatBlock = page.getByRole('region', { name: 'Formato', exact: true })
    const excerpt = 'Checklist de 7 passos para validar uma pesquisa de mercado antes de contratar.'
    await expect(formatBlock.locator('blockquote', { hasText: excerpt })).toBeVisible()
    await expect(formatBlock.getByRole('link', { name: postUrl('105') })).toHaveAttribute('href', postUrl('105'))
  })

  test('abre o post que sustenta o achado com data, formato, métricas e o texto completo', async ({
    page,
    request,
  }) => {
    const projectId = await createLinkedinProject(request, 'full')
    await openLinkedinPage(page, projectId)

    const formatBlock = page.getByRole('region', { name: 'Formato', exact: true })
    const supportLine = formatBlock.locator(`li[data-post="${postUrl('105')}"]`)
    await expect(supportLine).toContainText('Post que sustenta')
    await expect(supportLine).toContainText('Carrossel')
    await expect(supportLine).toContainText(/22 de out\.? de 2026/)
    await expect(supportLine).toContainText('1.240')
    await expect(supportLine).toContainText('87')
    await expect(supportLine).toContainText('64')

    await supportLine.getByRole('button', { name: 'ver o texto completo' }).click()
    await expect(supportLine.getByText('Baixe o checklist completo no primeiro comentário.')).toBeVisible()
    await expect(supportLine.getByRole('link', { name: 'abrir o post no LinkedIn' })).toHaveAttribute(
      'href',
      postUrl('105'),
    )
  })

  test('mostra só o trecho e o link quando o achado aponta para um post que não foi gravado', async ({
    page,
    request,
  }) => {
    const allPostUrls = FIXTURES.competitorFiles.flatMap((file) => file.posts.map((post) => post.url))
    const unsavedFinding = FIXTURES.synthesis.findings.find(
      (finding) => finding.kind === 'fact' && finding.url && !allPostUrls.includes(finding.url),
    )
    expect(unsavedFinding?.url).toBeTruthy()
    const unsavedUrl = unsavedFinding?.url ?? ''

    const projectId = await createLinkedinProject(request, 'full')
    await openLinkedinPage(page, projectId)

    const row = page.locator('li[data-kind="fact"]', { hasText: unsavedFinding?.statement })
    await expect(row.locator('blockquote')).toContainText(unsavedFinding?.excerpt ?? '')
    await expect(row.getByRole('link', { name: unsavedUrl })).toHaveAttribute('href', unsavedUrl)
    await expect(page.locator(`[data-post="${unsavedUrl}"]`)).toHaveCount(0)
    await expect(row.locator('xpath=following-sibling::li[@data-post]')).toHaveCount(0)
  })

  test('a Visão geral põe os concorrentes lado a lado com seguidores, posts autorais, posts por semana e formatos', async ({
    page,
    request,
  }) => {
    const projectId = await createLinkedinProject(request, 'full')
    await openLinkedinPage(page, projectId)

    const tabs = page.getByRole('navigation', { name: TABS_NAME })
    await expect(tabs.getByRole('button', { name: 'Visão geral' })).toHaveAttribute('aria-pressed', 'true')
    await expect(tabs.getByRole('button')).toHaveCount(FIXTURES.competitors.length + 1)

    const overview = section(page, 'Comparativo dos concorrentes')
    for (const column of ['Seguidores', 'Posts autorais', 'Posts por semana', 'Formatos']) {
      await expect(overview.getByRole('columnheader', { name: column, exact: true })).toBeVisible()
    }
    const alfaRow = overview.locator('tr[data-competitor="Alfa Pesquisa"]')
    const betaRow = overview.locator('tr[data-competitor="Beta Insights"]')
    await expect(alfaRow).toContainText('18.400')
    await expect(alfaRow).toContainText('0,6')
    await expect(alfaRow).toContainText('3 carrossel')
    await expect(betaRow).toContainText('9.200')
    await expect(betaRow).toContainText('0,2')
    await expect(betaRow).toContainText('1 texto')
  })

  test('a aba de Alfa lista os posts lidos com a maior reação primeiro e ordena por data', async ({
    page,
    request,
  }) => {
    const projectId = await createLinkedinProject(request, 'full')
    await openLinkedinPage(page, projectId)
    await openCompetitorTab(page, 'Alfa Pesquisa')

    const postsSection = section(page, 'Posts lidos')
    const rows = postsSection.locator('tbody tr[data-post]')
    await expect(rows).toHaveCount(VISIBLE_POSTS)
    const firstRow = rows.first()
    await expect(firstRow).toHaveAttribute('data-post', postUrl('105'))
    await expect(firstRow).toContainText('Checklist de 7 passos para validar uma pesquisa de mercado antes de contratar.')
    await expect(firstRow).toContainText('Carrossel')
    await expect(firstRow).toContainText(/22 de out\.? de 2026/)
    await expect(firstRow.getByRole('cell').nth(3)).toHaveText('1.240')
    await expect(firstRow.getByRole('cell').nth(4)).toHaveText('87')
    await expect(firstRow.getByRole('cell').nth(5)).toHaveText('64')
    await expect(firstRow.getByRole('link', { name: 'abrir' })).toHaveAttribute('href', postUrl('105'))

    await postsSection.getByRole('button', { name: 'Mais recentes' }).click()
    await expect(rows.first()).toHaveAttribute('data-post', postUrl('101'))

    await postsSection.getByRole('button', { name: `ver todos os ${ALFA_POST_COUNT} posts` }).click()
    await expect(rows).toHaveCount(ALFA_POST_COUNT)
  })

  test('a aba de Alfa mostra os 5 maiores, formato e ritmo e a leitura do Grok com Fato ou Hipótese e link', async ({
    page,
    request,
  }) => {
    const projectId = await createLinkedinProject(request, 'full')
    await openLinkedinPage(page, projectId)
    await openCompetitorTab(page, 'Alfa Pesquisa')

    const topPosts = section(page, 'Os 5 posts de maior reação').locator('li[data-post]')
    await expect(topPosts).toHaveCount(VISIBLE_POSTS)
    expect(await topPosts.evaluateAll((items) => items.map((item) => item.getAttribute('data-post')))).toEqual(
      ALFA_TOP_POSTS.map(postUrl),
    )

    const rhythm = section(page, 'Formato e ritmo')
    const carouselRow = rhythm.getByRole('row', { name: /Carrossel/ })
    await expect(carouselRow.getByRole('cell').nth(1)).toHaveText('3')
    await expect(carouselRow.getByRole('cell').nth(2)).toHaveText('723')
    await expect(rhythm.getByText('Posts por dia da semana')).toBeVisible()
    for (const weekday of ['seg', 'ter', 'qua', 'qui', 'sex', 'sáb', 'dom']) {
      await expect(rhythm.getByText(weekday, { exact: true })).toBeVisible()
    }

    const readingAnswers = section(page, 'Leitura do Grok').locator('[data-reading]')
    await expect(readingAnswers).toHaveCount(READING_KEYS.length)
    for (const key of READING_KEYS) {
      await expect(readingAnswers.and(page.locator(`[data-reading="${key}"]`))).toContainText(/Fato|Hipótese/)
    }
    await expect(section(page, 'Leitura do Grok').getByRole('link', { name: 'ver o post' })).toHaveCount(READING_WITH_LINK)
    await expect(page.locator('[data-reading="format"]').getByRole('link', { name: 'ver o post' })).toHaveAttribute(
      'href',
      postUrl('105'),
    )
    await expect(page.locator('[data-reading="frequency"]')).toContainText('Hipótese')
  })

  test('a métrica ausente da Beta aparece como "não aparece" e o texto cortado abre inteiro com o link do post', async ({
    page,
    request,
  }) => {
    const projectId = await createLinkedinProject(request, 'full')
    await openLinkedinPage(page, projectId)
    await openCompetitorTab(page, 'Beta Insights')

    const missingMetricRow = postRow(page, postUrl('202'))
    await expect(missingMetricRow.getByRole('cell').nth(4)).toHaveText(NOT_SHOWN)
    await expect(missingMetricRow.getByRole('cell').nth(3)).toHaveText('85')

    const truncatedRow = postRow(page, postUrl('204'))
    await expect(truncatedRow.getByRole('link', { name: 'abrir' })).toHaveAttribute('href', postUrl('204'))
    await truncatedRow.getByRole('button').first().click()
    const fullText = section(page, 'Posts lidos').locator('tr:has(p)')
    await expect(fullText.locator('p').first()).toHaveText(/^.{1500}…$/s)
    await expect(fullText).toContainText('Texto cortado no limite do app')
    await expect(fullText.getByRole('link', { name: 'abrir o post no LinkedIn' })).toHaveAttribute(
      'href',
      postUrl('204'),
    )
  })

  test('a aba de Gama (partial) mostra o aviso de leitura parcial com o que já foi gravado', async ({
    page,
    request,
  }) => {
    const partialName = findCompetitorName((_posts, status) => status === 'partial')
    const projectId = await createLinkedinProject(request, 'full')
    await openLinkedinPage(page, projectId)
    await openCompetitorTab(page, partialName)

    await expect(page.getByText('Leitura parcial: o que já foi gravado aparece abaixo')).toBeVisible()
    await expect(section(page, 'Posts lidos').locator('tbody tr[data-post]')).not.toHaveCount(0)
  })

  test('a aba de um concorrente complete sem posts mostra que não publicou nos últimos 90 dias e frequência 0', async ({
    page,
    request,
  }) => {
    const emptyName = findCompetitorName((posts, status) => status === 'complete' && posts === 0)
    const projectId = await createLinkedinProject(request, 'full')
    await openLinkedinPage(page, projectId)
    await openCompetitorTab(page, emptyName)

    await expect(page.getByText('Não publicou nos últimos 90 dias')).toBeVisible()
    await expect(section(page, 'Resumo da página')).toContainText('0,0')
    await expect(section(page, 'Posts lidos')).toHaveCount(0)
    await expect(section(page, 'Formato e ritmo')).toHaveCount(0)
    await expect(section(page, 'Os 5 posts de maior reação')).toHaveCount(0)
  })

  test('com só a síntese gravada a página aparece como hoje e avisa que os posts não foram gravados, sem erro', async ({
    page,
    request,
  }) => {
    const projectId = await createLinkedinProject(request, 'synthesis-only')
    await openLinkedinPage(page, projectId)

    await expect(page.getByLabel('Nota 7 de 10')).toBeVisible()
    await expect(page.getByText('Os posts dos concorrentes não foram gravados nesta coleta.')).toBeVisible()
    await expect(page.getByRole('alert')).toHaveCount(0)
    await expect(page.getByRole('navigation', { name: TABS_NAME })).toHaveCount(0)
    await expect(page.getByText('Post que sustenta')).toHaveCount(0)
  })

  test('sem coleta diz que a pesquisa avançada ainda não foi coletada e não manda procurar o prompt na página do projeto', async ({
    page,
    request,
  }) => {
    const projectId = await createLinkedinProject(request, 'none')
    await page.goto(`/projects/${projectId}/channels/linkedin`)

    await expect(page.getByText('A pesquisa avançada do LinkedIn ainda não foi coletada.')).toBeVisible()
    await expect(page.getByRole('link', { name: 'Voltar ao projeto' })).toBeVisible()
    await expect(page.getByText('página do projeto')).toHaveCount(0)
  })

  test('o canal instagram continua sem abas e sem selo', async ({ page, request }) => {
    const projectId = await createLinkedinProject(request, 'full')
    await saveChannelViaApi(request, projectId, 'instagram', {
      score: 6,
      rationale: 'Canal com presença moderada entre os concorrentes',
      bestContent: { type: 'Reels curtos', evidence: 'Mil visualizações por reel', basis: 'hypothesis' },
      findings: [{ competitor: 'Alfa Pesquisa', aspect: 'topic', kind: 'hypothesis', statement: 'Foca em bastidores' }],
    })

    await page.goto(`/projects/${projectId}/channels/instagram`)
    await expect(page.getByRole('heading', { name: 'Instagram', level: 1 })).toBeVisible()
    await expect(page.getByText(SEAL_TEXT)).toHaveCount(0)
    await expect(page.getByRole('navigation', { name: TABS_NAME })).toHaveCount(0)
  })

  test('a página do SEO continua igual', async ({ page, request }) => {
    const projectId = await createLinkedinProject(request, 'full')

    await page.goto(`/projects/${projectId}/channels/seo`)
    await expect(page.getByRole('heading', { name: 'SEO e blog', level: 1 })).toBeVisible()
    await expect(page.getByText('Nenhuma rodada de SEO gravada ainda.')).toBeVisible()
    await expect(page.getByText(SEAL_TEXT)).toHaveCount(0)
  })
})
