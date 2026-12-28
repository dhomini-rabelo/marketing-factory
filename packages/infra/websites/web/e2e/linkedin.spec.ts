import { mkdirSync } from 'node:fs'
import { expect, test, type APIRequestContext, type Locator, type Page } from '@playwright/test'
import {
  ANALYSIS_EVIDENCE_URL,
  ANALYSIS_TABLE_CAPTION,
  buildLinkedinAnalysisBody,
  putLinkedinAnalysis,
  readLinkedinCompetitorFixtures,
  saveLinkedinCompetitorViaApi,
  saveLinkedinFixturesViaApi,
  type LinkedinCompetitorFixture,
  type LinkedinScenario,
} from '@e2e/helpers/linkedin-fixtures'
import { API_URL, createProjectViaApi, saveChannelViaApi } from '@e2e/helpers/project-api'
import {
  expectPanelAboveBar,
  expectStepsStacked,
  findResearchPanel,
  findStep,
  measureResearchPanel,
} from '@e2e/helpers/research-panel'
import { openSeoTab } from '@e2e/helpers/seo-tabs'

const POST_URL_PREFIX = 'https://www.linkedin.com/feed/update/urn:li:activity:7000000000000000'
const SEAL_TEXT = 'Pesquisa avançada · Grok bot'
const TABS_NAME = 'Visão geral ou um concorrente'
const NOT_SHOWN = 'não aparece'
const ADVANCED_EMPTY_TEXT = 'Nenhuma pesquisa avançada do LinkedIn gravada ainda.'
const NOT_COLLECTED_TEXT = 'Este canal ainda não foi coletado.'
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

async function openLinkedinInitialTab(page: Page, projectId: string): Promise<void> {
  await page.goto(`/projects/${projectId}/channels/linkedin/pesquisa-inicial`)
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

type FoundCompetitor = {
  name: string
  file: LinkedinCompetitorFixture
}

function findCompetitor(predicate: (file: LinkedinCompetitorFixture) => boolean): FoundCompetitor {
  const index = FIXTURES.competitorFiles.findIndex(predicate)
  expect(index).toBeGreaterThanOrEqual(0)
  return { name: FIXTURES.competitors[index].name, file: FIXTURES.competitorFiles[index] }
}

async function openCompetitorPage(page: Page, request: APIRequestContext, competitorName: string): Promise<void> {
  const projectId = await createLinkedinProject(request, 'full')
  await openLinkedinPage(page, projectId)
  await openCompetitorTab(page, competitorName)
}

const CHAPTERS_NAME = 'Capítulos da pesquisa'
const NARROW_SCROLL_MARGIN = 96
const NARROW_VIEWPORTS = [
  { width: 600, height: 900 },
  { width: 390, height: 844 },
]

test.describe.configure({ mode: 'serial' })

test.describe('linkedin channel page', () => {
  test('mostra nota, justificativa, selo com a data e o achado de formato com o trecho e o link do post', async ({
    page,
    request,
  }) => {
    const projectId = await createLinkedinProject(request, 'full')
    await openLinkedinInitialTab(page, projectId)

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

  test('o achado hipótese mostra o link gravado', async ({ page, request }) => {
    const projectId = await createLinkedinProject(request, 'synthesis-only')
    const statement = 'Hipótese inventada para o teste: prioriza carrossel.'
    const url = 'https://fixture.example/hipotese'
    await saveChannelViaApi(request, projectId, 'linkedin', {
      ...FIXTURES.synthesis,
      findings: [
        ...FIXTURES.synthesis.findings,
        { competitor: FIXTURES.competitors[0].name, aspect: 'format', kind: 'hypothesis', statement, url },
      ],
    })
    await openLinkedinInitialTab(page, projectId)

    const row = page.getByRole('region', { name: 'Formato', exact: true }).getByRole('listitem').filter({ hasText: statement })
    await expect(row.getByText('Hipótese', { exact: true })).toBeVisible()
    await expect(row.getByRole('link', { name: url })).toHaveAttribute('href', url)
  })

  test('abre o post que sustenta o achado com data, formato, métricas e o texto completo', async ({
    page,
    request,
  }) => {
    const projectId = await createLinkedinProject(request, 'full')
    await openLinkedinInitialTab(page, projectId)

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
    await openLinkedinInitialTab(page, projectId)

    const row = page.locator('li[data-kind="fact"]', { hasText: unsavedFinding?.statement })
    await expect(row.locator('blockquote')).toContainText(unsavedFinding?.excerpt ?? '')
    await expect(row.getByRole('link', { name: unsavedUrl })).toHaveAttribute('href', unsavedUrl)
    const formatBlock = page.getByRole('region', { name: 'Formato', exact: true })
    await expect(formatBlock.locator(`li[data-post="${postUrl('105')}"]`)).toBeVisible()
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

  test('com só a inicial gravada, a avançada mostra a frase única e a nota fica na aba inicial', async ({
    page,
    request,
  }) => {
    const projectId = await createLinkedinProject(request, 'synthesis-only')
    await openLinkedinPage(page, projectId)

    await expect(page.getByText(ADVANCED_EMPTY_TEXT)).toBeVisible()
    await expect(page.getByLabel('Nota 7 de 10')).toHaveCount(0)
    await expect(page.getByText('Os posts dos concorrentes não foram gravados nesta coleta.')).toHaveCount(0)
    await expect(page.getByRole('alert')).toHaveCount(0)
    await expect(page.getByRole('navigation', { name: TABS_NAME })).toHaveCount(0)

    const researchTabs = page.getByRole('navigation', { name: 'Abas do LinkedIn' })
    await researchTabs.getByRole('link', { name: 'Pesquisa inicial', exact: true }).click()

    await expect(page).toHaveURL(new RegExp(`/projects/${projectId}/channels/linkedin/pesquisa-inicial$`))
    await expect(page.getByLabel('Nota 7 de 10')).toBeVisible()
  })

  test('com a coleta gravada e sem a inicial, a avançada abre com os concorrentes', async ({ page, request }) => {
    const projectId = await createLinkedinProject(request, 'collection-only')
    await openLinkedinPage(page, projectId)

    const competitorTabs = page.getByRole('navigation', { name: TABS_NAME })
    await expect(competitorTabs.getByRole('button')).toHaveCount(FIXTURES.competitors.length + 1)
    await expect(page.getByText(ADVANCED_EMPTY_TEXT)).toHaveCount(0)

    await openLinkedinInitialTab(page, projectId)
    await expect(page.getByText(NOT_COLLECTED_TEXT)).toBeVisible()
  })

  test('sem coleta diz que não há pesquisa avançada gravada e não manda procurar o prompt na página do projeto', async ({
    page,
    request,
  }) => {
    const projectId = await createLinkedinProject(request, 'none')
    await openLinkedinPage(page, projectId)

    await expect(page).toHaveURL(new RegExp(`/projects/${projectId}/channels/linkedin/pesquisa-avancada$`))
    await expect(page.getByText(ADVANCED_EMPTY_TEXT)).toBeVisible()
    await expect(page.getByRole('link', { name: 'Voltar ao projeto' })).toHaveCount(0)
    await expect(page.getByText('página do projeto')).toHaveCount(0)

    await openLinkedinInitialTab(page, projectId)
    await expect(page.getByText(NOT_COLLECTED_TEXT)).toBeVisible()
    await expect(page.getByRole('link', { name: 'Voltar ao projeto' })).toBeVisible()
  })

  test('o canal instagram não mostra as abas do LinkedIn nem o selo', async ({ page, request }) => {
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
    await expect(page.getByRole('heading', { name: 'SEO', level: 1, exact: true })).toBeVisible()
    await openSeoTab(page, 'Pesquisa avançada')
    await expect(page.getByText('Nenhuma pesquisa avançada de SEO gravada ainda.')).toBeVisible()
    await expect(page.getByText(SEAL_TEXT)).toHaveCount(0)
  })
})

test.describe('linkedin channel page people', () => {
  const withReactionsClosed = () => findCompetitor((file) => file.people?.sample.reactionsListRead === false && !!file.people.audience)
  const withSmallSample = () => findCompetitor((file) => !!file.people?.commenters && file.people.sample.commentsRead < 20 && file.people.representatives.length === 0)
  const withRepresentatives = () => findCompetitor((file) => (file.people?.representatives.length ?? 0) > 0 && (file.people?.sample.commentsRead ?? 0) >= 20)

  test('o bloco de audiência diz que é inferido de quem comenta e reage e que o perfil real dos seguidores não aparece', async ({
    page,
    request,
  }) => {
    const { name } = withReactionsClosed()
    await openCompetitorPage(page, request, name)

    const audience = section(page, 'Quem acompanha a marca')
    await expect(audience.getByText('inferido de quem comenta e reage')).toBeVisible()
    await expect(audience.locator('[data-estado="nao-aparece"]')).toContainText(NOT_SHOWN)
    await expect(audience).toContainText('Perfil real dos seguidores')
    await expect(audience).toContainText('lista de reações não abriu')
  })

  test('os cargos que mais comentam saem ranqueados por cargo e por nível, com a base em posts e comentários e sem nome', async ({
    page,
    request,
  }) => {
    const { name, file } = withRepresentatives()
    await openCompetitorPage(page, request, name)

    const commenters = section(page, 'Cargos que mais comentam')
    await expect(commenters).toContainText(
      `${file.people?.sample.commentsRead} comentários em ${file.people?.sample.postsRead} posts`,
    )
    const topRole = file.people?.commenters?.byRole[0]
    const roleRow = commenters.locator(`li[data-cargo="${topRole?.role}"]`)
    await expect(roleRow).toContainText(String(topRole?.comments))
    await expect(roleRow).toContainText('%')
    await expect(commenters.locator(`li[data-nivel="${topRole?.seniority}"]`)).toContainText(String(topRole?.comments))
    for (const representative of file.people?.representatives ?? []) {
      await expect(commenters).not.toContainText(representative.name)
    }
  })

  test('os comentários sem cargo aparecem como "cargo não aparece" com a contagem', async ({ page, request }) => {
    const { name, file } = withRepresentatives()
    await openCompetitorPage(page, request, name)

    const unknownRow = section(page, 'Cargos que mais comentam').locator('li[data-cargo="nao-aparece"]')
    await expect(unknownRow).toContainText('cargo não aparece')
    await expect(unknownRow).toContainText(String(file.people?.commenters?.unknownRole))
  })

  test('com poucos comentários mostra "amostra pequena" e o ranking sem percentual', async ({ page, request }) => {
    const { name, file } = withSmallSample()
    await openCompetitorPage(page, request, name)

    const commenters = section(page, 'Cargos que mais comentam')
    await expect(commenters).toContainText(`amostra pequena (${file.people?.sample.commentsRead} comentários)`)
    await expect(commenters.locator('li[data-cargo]').first()).toBeVisible()
    await expect(commenters).not.toContainText('%')
  })

  test('os representantes que engajam aparecem com nome, cargo e os posts onde interagiram', async ({ page, request }) => {
    const { name, file } = withRepresentatives()
    await openCompetitorPage(page, request, name)

    const representative = file.people?.representatives[0]
    const row = section(page, 'Representantes da empresa que engajam').locator(`tr[data-representante="${representative?.name}"]`)
    await expect(row).toContainText(representative?.title ?? '')
    await expect(row).toContainText('C-level')
    const engagedPosts = new Set(representative?.engagement.map((item) => item.postUrl)).size
    await expect(row).toContainText(`${engagedPosts} de ${file.people?.sample.postsRead}`)

    await row.getByText(`${engagedPosts} de ${file.people?.sample.postsRead}`).click()
    const links = row.getByRole('group').getByRole('link')
    await expect(links).toHaveCount(engagedPosts)
    await expect(links.first()).toBeVisible()
    const hrefs = await links.evaluateAll((anchors) => anchors.map((anchor) => anchor.getAttribute('href')))
    expect(new Set(hrefs)).toEqual(new Set(representative?.engagement.map((item) => item.postUrl)))
  })

  test('sem representante na amostra diz quantos comentários foram lidos', async ({ page, request }) => {
    const { name, file } = withSmallSample()
    await openCompetitorPage(page, request, name)

    await expect(section(page, 'Representantes da empresa que engajam')).toContainText(
      `nenhum representante apareceu na amostra de ${file.people?.sample.commentsRead} comentários`,
    )
  })

  test('os posts do CEO aparecem com data, formato, trecho, métricas, link e a leitura', async ({ page, request }) => {
    const { name, file } = withRepresentatives()
    await openCompetitorPage(page, request, name)

    const representative = file.people?.representatives.find((item) => item.postsStatus === 'read')
    const post = representative?.posts[0]
    const card = section(page, 'O que os representantes publicam').locator(`article[data-representante="${representative?.name}"]`)
    const row = card.locator(`tr[data-post="${post?.url}"]`)
    await expect(row).toContainText(/20 de nov\.? de 2026/)
    await expect(row).toContainText('Texto')
    await expect(row).toContainText(post?.text ?? '')
    await expect(row.getByRole('cell').nth(3)).toHaveText(String(post?.reactions))
    await expect(row.getByRole('cell').nth(4)).toHaveText(String(post?.comments))
    await expect(row.getByRole('cell').nth(5)).toHaveText(String(post?.reposts))
    await expect(row.getByRole('link', { name: 'abrir post' })).toHaveAttribute('href', post?.url ?? '')
    await expect(card).toContainText('Fato')
    await expect(card).toContainText(representative?.reading?.text ?? '')
  })

  test('o representante de perfil que não abre aparece com "perfil não abre"', async ({ page, request }) => {
    const { name, file } = withRepresentatives()
    await openCompetitorPage(page, request, name)

    const closed = file.people?.representatives.find((item) => item.postsStatus === 'not_visible')
    const card = section(page, 'O que os representantes publicam').locator(`article[data-representante="${closed?.name}"]`)
    await expect(card).toHaveAttribute('data-posts-status', 'not_visible')
    await expect(card).toContainText('perfil não abre')
  })

  test('o representante além do terceiro perfil aparece com "posts não lidos"', async ({ page, request }) => {
    const { name, file } = withRepresentatives()
    await openCompetitorPage(page, request, name)

    const unread = file.people?.representatives.find((item) => item.postsStatus === 'not_read')
    const card = section(page, 'O que os representantes publicam').locator(`article[data-representante="${unread?.name}"]`)
    await expect(card).toHaveAttribute('data-posts-status', 'not_read')
    await expect(card).toContainText('posts não lidos')
  })

  test('sem pessoas coletadas mostra "pessoas não coletadas nesta coleta" no lugar dos 4 blocos e mantém os posts', async ({
    page,
    request,
  }) => {
    const { name } = findCompetitor((file) => file.people === undefined && file.posts.length > 0)
    await openCompetitorPage(page, request, name)

    await expect(page.locator('[data-secao="pessoas"]')).toContainText('pessoas não coletadas nesta coleta')
    for (const title of [
      'Quem acompanha a marca',
      'Cargos que mais comentam',
      'Representantes da empresa que engajam',
      'O que os representantes publicam',
    ]) {
      await expect(section(page, title)).toHaveCount(0)
    }
    await expect(section(page, 'Posts lidos')).toBeVisible()
  })
})

test.describe('linkedin channel page newsletter', () => {
  const withEditionsWithoutDate = () =>
    findCompetitor((file) => file.newsletter?.items.some((item) => item.editions.some((edition) => edition.publishedAt === null) && item.editions.some((edition) => edition.publishedAt !== null)) === true)
  const withSubscribersHidden = () => findCompetitor((file) => file.newsletter?.items.some((item) => item.subscribers === null) === true)
  const withStatus = (status: string) => findCompetitor((file) => file.newsletter?.status === status)

  test('o bloco da newsletter mostra nome, frequência, assinantes, as edições e a leitura com Fato', async ({ page, request }) => {
    const { name, file } = withEditionsWithoutDate()
    await openCompetitorPage(page, request, name)

    const item = file.newsletter?.items.find((candidate) => candidate.reading?.kind === 'fact')
    const card = section(page, 'Newsletter').locator(`article[data-newsletter="${item?.name}"]`)
    await expect(card).toContainText(item?.frequency ?? '')
    await expect(card).toContainText(`Assinantes: ${item?.subscribers?.toLocaleString('pt-BR')}`)
    await expect(card.locator('tr[data-edicao]')).toHaveCount(item?.editions.length ?? 0)
    await expect(card).toContainText('Fato')
    await expect(card).toContainText(item?.reading?.text ?? '')
  })

  test('a edição sem data aparece como "sem data" depois das datadas', async ({ page, request }) => {
    const { name, file } = withEditionsWithoutDate()
    await openCompetitorPage(page, request, name)

    const item = file.newsletter?.items.find((candidate) => candidate.editions.some((edition) => edition.publishedAt === null))
    const undated = item?.editions.find((edition) => edition.publishedAt === null)
    const rows = section(page, 'Newsletter').locator(`article[data-newsletter="${item?.name}"] tr[data-edicao]`)
    await expect(rows.last()).toHaveAttribute('data-edicao', undated?.title ?? '')
    await expect(rows.last()).toContainText('sem data')
    await expect(rows.first()).not.toContainText('sem data')
  })

  test('a edição sem endereço mostra o título sem link', async ({ page, request }) => {
    const { name, file } = findCompetitor((file) => file.newsletter?.items.some((item) => item.editions.some((edition) => edition.url === null)) === true)
    await openCompetitorPage(page, request, name)

    const item = file.newsletter?.items.find((candidate) => candidate.editions.some((edition) => edition.url === null))
    const edition = item?.editions.find((candidate) => candidate.url === null)
    const row = section(page, 'Newsletter').locator(`tr[data-edicao="${edition?.title}"]`)
    await expect(row).toContainText(edition?.title ?? '')
    await expect(row).toContainText('sem link')
    await expect(row.getByRole('link')).toHaveCount(0)
  })

  test('sem newsletter diz "não tem newsletter", onde o Grok olhou e que o recurso pode não estar liberado', async ({
    page,
    request,
  }) => {
    const { name, file } = withStatus('none')
    await openCompetitorPage(page, request, name)

    const message = section(page, 'Newsletter').locator('[data-estado="nao-tem"]')
    await expect(message).toContainText('não tem newsletter')
    await expect(message).toContainText(file.newsletter?.note ?? '')
    await expect(message).toContainText('a página não tenha o recurso liberado')
  })

  test('com a seção que não carregou diz "não apareceu" e nunca "não tem newsletter"', async ({ page, request }) => {
    const { name } = withStatus('not_seen')
    await openCompetitorPage(page, request, name)

    const newsletter = section(page, 'Newsletter')
    await expect(newsletter.locator('[data-estado="nao-apareceu"]')).toContainText('não apareceu')
    await expect(newsletter).not.toContainText('não tem newsletter')
  })

  test('sem o campo newsletter diz "newsletter não coletada nesta coleta"', async ({ page, request }) => {
    const { name } = findCompetitor((file) => file.newsletter === undefined)
    await openCompetitorPage(page, request, name)

    await expect(section(page, 'Newsletter')).toContainText('newsletter não coletada nesta coleta')
  })

  test('assinantes ausentes aparecem como "não aparece" e nunca como 0', async ({ page, request }) => {
    const { name, file } = withSubscribersHidden()
    await openCompetitorPage(page, request, name)

    const item = file.newsletter?.items.find((candidate) => candidate.subscribers === null)
    const card = section(page, 'Newsletter').locator(`article[data-newsletter="${item?.name}"]`)
    await expect(card).toContainText(`Assinantes: ${NOT_SHOWN}`)
    await expect(card).not.toContainText('Assinantes: 0')
  })

  test('a newsletter sem edições mostra o nome e "nenhuma edição visível" e a nota diz quantas outras existem', async ({
    page,
    request,
  }) => {
    const { name, file } = findCompetitor((file) => file.newsletter?.items.some((item) => item.editions.length === 0) === true)
    await openCompetitorPage(page, request, name)

    const item = file.newsletter?.items.find((candidate) => candidate.editions.length === 0)
    const newsletter = section(page, 'Newsletter')
    const card = newsletter.locator(`article[data-newsletter="${item?.name}"]`)
    await expect(card).toContainText(item?.name ?? '')
    await expect(card).toContainText('nenhuma edição visível')
    await expect(newsletter).toContainText('A página tem mais de 3 newsletters')
  })

  test('a Visão geral mostra a coluna Newsletter com sim, não e não apareceu, e a frequência quando há', async ({
    page,
    request,
  }) => {
    const projectId = await createLinkedinProject(request, 'full')
    await openLinkedinPage(page, projectId)

    const overview = section(page, 'Newsletter, lado a lado')
    const expectations = [
      { name: withStatus('has').name, status: 'sim', frequency: withStatus('has').file.newsletter?.items[0].frequency ?? '' },
      { name: withStatus('none').name, status: 'não', frequency: '—' },
      { name: withStatus('not_seen').name, status: 'não apareceu', frequency: '—' },
    ]
    for (const expected of expectations) {
      const cells = overview.locator(`tr[data-competitor="${expected.name}"]`).getByRole('cell')
      await expect(cells.nth(1)).toHaveText(expected.status)
      await expect(cells.nth(2)).toHaveText(expected.frequency)
    }
  })
})

test.describe('linkedin channel page research status panel', () => {
  const panel = (page: Page) => findResearchPanel(page)
  const collectStep = (page: Page) => findStep(page, '1 · Coletar')
  const analysisStep = (page: Page) => findStep(page, '2 · Analisar')
  const promptBox = (page: Page) => panel(page).getByLabel('Prompt para o Claude Code')
  const grokPromptBox = (page: Page) => panel(page).getByLabel('Prompt para o Grok')
  const copyAnalysisButton = (page: Page) => panel(page).getByRole('button', { name: 'Copiar prompt', exact: true })
  const copyGrokButton = (page: Page) => panel(page).getByRole('button', { name: 'Copiar prompt do Grok' })

  const promptDetails = (step: Locator) => step.locator('details')

  async function openPrompt(step: Locator): Promise<void> {
    await promptDetails(step).locator('summary').click()
    await expect(promptDetails(step)).toHaveAttribute('open', '')
  }

  async function captureProof(page: Page, name: string): Promise<void> {
    const directory = process.env.PROOF_SCREENSHOT_DIR
    if (!directory) return
    mkdirSync(directory, { recursive: true })
    await panel(page).screenshot({ path: `${directory}/${name}.png` })
  }

  async function collectOnly(request: APIRequestContext, projectId: string, count: number, status: 'complete' | 'partial') {
    for (const [index, competitor] of FIXTURES.competitors.slice(0, count).entries()) {
      await saveLinkedinCompetitorViaApi(request, projectId, competitor.name, {
        ...FIXTURES.competitorFiles[index],
        status,
      })
    }
  }

  test('S40 sem coleta mostra "Não feito", quantos aprovados faltam e o passo 2 bloqueado sem prompt', async ({
    page,
    request,
  }) => {
    const projectId = await createLinkedinProject(request, 'synthesis-only')
    await openLinkedinPage(page, projectId)

    const total = FIXTURES.competitors.length
    await expect(collectStep(page)).toHaveAttribute('data-estado', 'not-done')
    await expect(collectStep(page)).toContainText('Não feito')
    await expect(collectStep(page)).toContainText(`0 de ${total} concorrentes aprovados coletados`)
    await expect(collectStep(page).locator('[data-lista="faltam"]')).toContainText(FIXTURES.competitors[0].name)
    await expect(collectStep(page).locator('[data-lista="faltam"]')).toContainText(FIXTURES.competitors[total - 1].name)
    await expect(collectStep(page)).toContainText('docs/pesquisa-linkedin/prompt-grok.md')
    await openPrompt(collectStep(page))
    await expect(grokPromptBox(page)).toBeVisible()
    await expect(analysisStep(page)).toHaveAttribute('data-estado', 'blocked')
    await expect(analysisStep(page)).toContainText('Falta coletar ao menos um concorrente')
    await expect(promptBox(page)).toHaveCount(0)
    await expect(copyAnalysisButton(page)).toHaveCount(0)
    await captureProof(page, 'r26-nao-feita')
  })

  test('S41 com coleta que vem com um concorrente partial mostra "Parcial", o nome dele e o prompt com o aviso', async ({
    page,
    request,
  }) => {
    const projectId = await createLinkedinProject(request, 'full')
    await openLinkedinPage(page, projectId)

    const partialName = findCompetitor((file) => file.status === 'partial').name
    const total = FIXTURES.competitors.length
    await expect(collectStep(page)).toHaveAttribute('data-estado', 'partial')
    await expect(collectStep(page)).toContainText(`${total} de ${total} concorrentes aprovados coletados`)
    await expect(collectStep(page).locator('[data-lista="partial"]')).toContainText(partialName)
    await expect(collectStep(page).locator('[data-lista="faltam"]')).toHaveCount(0)
    await expect(collectStep(page)).toContainText('Coleta mais recente: ')
    await expect(analysisStep(page)).toHaveAttribute('data-estado', 'not-done')
    await expect(analysisStep(page).locator('[data-aviso="analise-parcial"]')).toContainText(`só os ${total} concorrentes coletados`)
    await expect(promptBox(page)).toContainText(`Concorrentes com coleta parcial (status partial), amostra incompleta (1): ${partialName}.`)
    await captureProof(page, 'r26-parcial-partial')
  })

  test('S42 com concorrente aprovado sem dado mostra "Parcial", os nomes que faltam e o prompt só com os coletados', async ({
    page,
    request,
  }) => {
    const projectId = await createLinkedinProject(request, 'synthesis-only')
    await collectOnly(request, projectId, 2, 'complete')
    await openLinkedinPage(page, projectId)

    const total = FIXTURES.competitors.length
    const collected = FIXTURES.competitors.slice(0, 2).map((competitor) => competitor.name)
    const missing = FIXTURES.competitors.slice(2).map((competitor) => competitor.name)
    await expect(collectStep(page)).toHaveAttribute('data-estado', 'partial')
    await expect(collectStep(page)).toContainText(`2 de ${total} concorrentes aprovados coletados`)
    await expect(collectStep(page).locator('[data-lista="faltam"]')).toContainText(missing.join(', '))
    await expect(promptBox(page)).toContainText(`Concorrentes coletados (2): ${collected.join(', ')}.`)
    await expect(promptBox(page)).toContainText(`fora desta análise (${missing.length}): ${missing.join(', ')}.`)
    await expect(analysisStep(page).locator('[data-aviso="analise-parcial"]')).toContainText('só os 2 concorrentes coletados')
    await captureProof(page, 'r26-parcial-faltam')
  })

  test('S43 com todos os aprovados coletados e completos mostra "Feito", sem aviso, com o prompt liberado', async ({
    page,
    request,
  }) => {
    const projectId = await createLinkedinProject(request, 'synthesis-only')
    await collectOnly(request, projectId, FIXTURES.competitors.length, 'complete')
    await openLinkedinPage(page, projectId)

    await expect(collectStep(page)).toHaveAttribute('data-estado', 'done')
    await expect(collectStep(page)).toContainText('Feito')
    await expect(collectStep(page).locator('[data-lista]')).toHaveCount(0)
    await expect(analysisStep(page).locator('[data-aviso="analise-parcial"]')).toHaveCount(0)
    await expect(analysisStep(page)).toContainText('Cole no Claude Code')
    await expect(promptBox(page)).toContainText('docs/pesquisa-linkedin/analise-claude.md')
    await expect(promptBox(page)).toContainText('Mostre a pesquisa completa na resposta')
    await captureProof(page, 'r26-completa')
  })

  test('S44 o botão Copiar põe o texto do prompt na área de transferência e confirma com "Copiado"', async ({
    page,
    request,
  }) => {
    const projectId = await createLinkedinProject(request, 'full')
    await openLinkedinPage(page, projectId)

    const shownPrompt = (await promptBox(page).textContent()) ?? ''
    await copyAnalysisButton(page).click()

    await expect(panel(page).getByRole('button', { name: 'Copiado' })).toBeVisible()
    expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(shownPrompt)
    expect(shownPrompt).toContain(`(id ${projectId})`)
    expect(shownPrompt).toContain('docs/pesquisa-linkedin/coletas/')
    await captureProof(page, 'r26-copiado')
  })

  test('S45 o painel fica abaixo do título do canal e diz que a análise não foi feita', async ({
    page,
    request,
  }) => {
    const projectId = await createLinkedinProject(request, 'full')
    await openLinkedinPage(page, projectId)

    const panelBox = await panel(page).boundingBox()
    const headingBox = await page.getByRole('heading', { name: /LinkedIn/, level: 1 }).boundingBox()
    expect(panelBox?.y).toBeGreaterThan(headingBox?.y ?? 0)
    await expect(analysisStep(page)).toHaveAttribute('data-estado', 'not-done')
    await expect(analysisStep(page)).toContainText('Análise: não feita')
    await expect(analysisStep(page)).toContainText('coletas/{data}/analise.md')
    await expect(panel(page)).not.toContainText('O app não sabe')
    await expect(panel(page)).not.toContainText('Análise feita')
  })

  test('S46 sem sintese nem coleta o painel aparece na página sem pesquisa avançada com o passo 2 bloqueado', async ({
    page,
    request,
  }) => {
    const projectId = await createLinkedinProject(request, 'none')
    await page.goto(`/projects/${projectId}/channels/linkedin`)

    await expect(page.getByText('Nenhuma pesquisa avançada do LinkedIn gravada ainda.')).toBeVisible()
    await expect(collectStep(page)).toHaveAttribute('data-estado', 'not-done')
    await expect(collectStep(page)).toContainText('0 de 0 concorrentes aprovados coletados')
    await expect(analysisStep(page)).toHaveAttribute('data-estado', 'blocked')
  })

  test('S47 se a lista de coletas falha ao carregar o painel avisa e não afirma "Não feito"', async ({ page, request }) => {
    const projectId = await createLinkedinProject(request, 'full')
    await page.route(/\/channels\/linkedin\/competitors$/, (route) => route.fulfill({ status: 500, headers: { 'access-control-allow-origin': '*' }, body: '{}' }))
    await openLinkedinPage(page, projectId)

    await expect(panel(page).locator('[data-aviso="status-indisponivel"]')).toContainText('Não foi possível ler o status')
    await expect(panel(page)).not.toContainText('Não feito')
    await expect(promptBox(page)).toHaveCount(0)
  })

  test('S48 sem coleta o passo 1 oferece o prompt do Grok com o id do projeto e a API já preenchidos e o botão Copiar', async ({
    page,
    request,
  }) => {
    const projectId = await createLinkedinProject(request, 'synthesis-only')
    await openLinkedinPage(page, projectId)

    await expect(collectStep(page)).toHaveAttribute('data-estado', 'not-done')
    await expect(collectStep(page)).toContainText('Cole no Grok')
    await expect(grokPromptBox(page)).toContainText(`PROJECT_ID: ${projectId}.`)
    await expect(grokPromptBox(page)).toContainText(`${API_URL}/projects/${projectId}`)
    await expect(copyGrokButton(page)).toBeVisible()
    const shown = (await grokPromptBox(page).textContent()) ?? ''
    expect(shown).not.toContain('troque pelo id')
    expect(shown).not.toContain('/projects/PROJECT_ID')
    await captureProof(page, 'r29-grok-nao-feita')
  })

  test('S49 o prompt do Grok continua oferecido com a coleta parcial e com a completa, sem esconder o status', async ({
    page,
    request,
  }) => {
    const partialProject = await createLinkedinProject(request, 'full')
    await openLinkedinPage(page, partialProject)
    await expect(collectStep(page)).toHaveAttribute('data-estado', 'partial')
    await expect(collectStep(page)).toContainText('Parcial')
    await openPrompt(collectStep(page))
    await expect(collectStep(page).locator('[data-lista="partial"]')).toBeVisible()
    await expect(copyGrokButton(page)).toBeVisible()
    await expect(grokPromptBox(page)).toContainText(`PROJECT_ID: ${partialProject}.`)
    await captureProof(page, 'r29-grok-parcial')

    const completeProject = await createLinkedinProject(request, 'synthesis-only')
    await collectOnly(request, completeProject, FIXTURES.competitors.length, 'complete')
    await openLinkedinPage(page, completeProject)
    await expect(collectStep(page)).toHaveAttribute('data-estado', 'done')
    await expect(collectStep(page)).toContainText('Feito')
    await expect(copyGrokButton(page)).toBeVisible()
    await expect(grokPromptBox(page)).toContainText(`PROJECT_ID: ${completeProject}.`)
    await captureProof(page, 'r29-grok-completa')
  })

  test('S50 o botão Copiar do Grok põe o prompt preenchido na área de transferência e confirma com "Copiado"', async ({
    page,
    request,
  }) => {
    const projectId = await createLinkedinProject(request, 'synthesis-only')
    await openLinkedinPage(page, projectId)

    const shown = (await grokPromptBox(page).textContent()) ?? ''
    await copyGrokButton(page).click()

    await expect(collectStep(page).getByRole('button', { name: 'Copiado' })).toBeVisible()
    const copied = await page.evaluate(() => navigator.clipboard.readText())
    expect(copied).toBe(shown)
    expect(copied).toContain(`PROJECT_ID: ${projectId}.`)
    expect(copied).toContain(`\`${API_URL}/projects/${projectId}\``)
    expect(copied).toContain(`A API do app fica em \`${API_URL}\``)
    expect(copied).not.toContain('troque pelo id')
    await captureProof(page, 'r29-grok-copiado')
  })

  test('S51 em 1440px os dois cartões ficam lado a lado na mesma linha, com o prompt recolhido e o Copiar visível', async ({
    page,
    request,
  }) => {
    const projectId = await createLinkedinProject(request, 'full')
    await page.setViewportSize({ width: 1440, height: 900 })
    await openLinkedinPage(page, projectId)
    await measureResearchPanel(page)

    const collectBox = await collectStep(page).boundingBox()
    const analysisBox = await analysisStep(page).boundingBox()
    expect(collectBox?.y).toBe(analysisBox?.y)
    expect(analysisBox?.x).toBeGreaterThan((collectBox?.x ?? 0) + (collectBox?.width ?? 0) - 1)
    await expect(promptDetails(collectStep(page))).not.toHaveAttribute('open', '')
    await expect(promptDetails(analysisStep(page))).not.toHaveAttribute('open', '')
    await expect(grokPromptBox(page)).toBeHidden()
    await expect(promptBox(page)).toBeHidden()
    await expect(copyGrokButton(page)).toBeVisible()
    await expect(copyAnalysisButton(page)).toBeVisible()
    await captureProof(page, 'r34-1440-recolhido')

    await openPrompt(analysisStep(page))
    await expect(promptBox(page)).toBeVisible()
    await expect(copyAnalysisButton(page)).toBeVisible()
    const collectAfterOpen = await collectStep(page).boundingBox()
    expect(collectAfterOpen?.height).toBe(collectBox?.height)
    await captureProof(page, 'r34-1440-expandido')
  })

  test('S52 em 600px os cartões empilham, com o Passo 1 acima do Passo 2 e o Copiar visível', async ({ page, request }) => {
    const projectId = await createLinkedinProject(request, 'full')
    await page.setViewportSize({ width: 600, height: 900 })
    await openLinkedinPage(page, projectId)

    const collectBox = await collectStep(page).boundingBox()
    const analysisBox = await analysisStep(page).boundingBox()
    expect(analysisBox?.y).toBeGreaterThan((collectBox?.y ?? 0) + (collectBox?.height ?? 0) - 1)
    await expect(promptDetails(collectStep(page))).not.toHaveAttribute('open', '')
    await expect(copyGrokButton(page)).toBeVisible()
    await expect(copyAnalysisButton(page)).toBeVisible()
    await captureProof(page, 'r34-600-empilhado')
  })

  test('S58 o painel mostra a análise "não feita", "feita em" depois do PUT e "desatualizada" quando a coleta é mais nova', async ({
    page,
    request,
  }) => {
    const projectId = await createLinkedinProject(request, 'full')
    await page.setViewportSize({ width: 1440, height: 900 })
    await openLinkedinPage(page, projectId)

    await expect(analysisStep(page)).toHaveAttribute('data-estado', 'not-done')
    await expect(analysisStep(page)).toContainText('Análise: não feita')
    await expect(analysisStep(page)).toContainText('Próximo passo')
    await captureProof(page, 'r36-painel-nao-feita')

    await putLinkedinAnalysis(request, projectId, buildLinkedinAnalysisBody())
    await openLinkedinPage(page, projectId)

    await expect(analysisStep(page)).toHaveAttribute('data-estado', 'done')
    await expect(analysisStep(page)).toContainText('Análise feita em 10/12/2026')
    await expect(copyAnalysisButton(page)).toBeVisible()
    await expect(analysisStep(page)).not.toContainText('Próximo passo')
    await captureProof(page, 'r36-painel-feita')

    await putLinkedinAnalysis(request, projectId, buildLinkedinAnalysisBody({ collectedAt: '2026-11-01' }))
    await openLinkedinPage(page, projectId)

    await expect(analysisStep(page)).toHaveAttribute('data-estado', 'outdated')
    await expect(analysisStep(page)).toContainText('mais nova que a análise de')
    await expect(analysisStep(page)).toContainText('Próximo passo')
    await captureProof(page, 'r36-painel-desatualizada')
  })

  test('S63 os cards ficam no mesmo lugar sem dados, com coleta parcial e com a análise gravada, acima da barra', async ({
    page,
    request,
  }) => {
    const emptyProject = await createLinkedinProject(request, 'none')
    await openLinkedinPage(page, emptyProject)
    const emptyBox = await measureResearchPanel(page)
    const headingBox = await page.getByRole('heading', { name: /LinkedIn/, level: 1 }).boundingBox()
    expect(emptyBox.y).toBeGreaterThanOrEqual(headingBox!.y + headingBox!.height)

    const projectId = await createLinkedinProject(request, 'full')
    await openLinkedinPage(page, projectId)
    await expect(collectStep(page)).toHaveAttribute('data-estado', 'partial')
    const partialBox = await measureResearchPanel(page)
    expect(Math.abs(partialBox.y - emptyBox.y)).toBeLessThanOrEqual(1)

    await putLinkedinAnalysis(request, projectId, buildLinkedinAnalysisBody())
    await openLinkedinPage(page, projectId)
    await expect(analysisStep(page)).toHaveAttribute('data-estado', 'done')
    await expectPanelAboveBar(page, emptyBox, page.getByRole('navigation', { name: CHAPTERS_NAME }).locator('..'))

    await expectStepsStacked(page)
  })

  test('S59 o prompt do passo 2 manda gravar a análise por PUT na API do projeto', async ({ page, request }) => {
    const projectId = await createLinkedinProject(request, 'full')
    await openLinkedinPage(page, projectId)
    await openPrompt(analysisStep(page))

    await expect(promptBox(page)).toContainText(`PUT ${API_URL}/projects/${projectId}/channels/linkedin/analysis`)
    await expect(promptBox(page)).toContainText('docs/pesquisa-linkedin/analise-api.md')
  })

  test('S60 o texto do passo 2 e o prompt não dizem que o app não sabe se a análise foi feita', async ({ page, request }) => {
    const projectId = await createLinkedinProject(request, 'full')
    await openLinkedinPage(page, projectId)
    await openPrompt(analysisStep(page))

    await expect(analysisStep(page)).toContainText('O prompt manda gravar a análise neste app')
    await expect(analysisStep(page)).not.toContainText('não sabe')
    await expect(promptBox(page)).not.toContainText('não sabe')
    await expect(panel(page)).not.toContainText('O app não sabe')
  })
})

test.describe('linkedin channel page analysis section', () => {
  const analysisSection = (page: Page) => section(page, 'Análise')
  const stateNotice = (page: Page, state: string) => analysisSection(page).locator(`[data-estado="${state}"]`)
  const ANALYSIS_URL_PATTERN = '**/channels/linkedin/analysis'

  async function captureViewportProof(page: Page, name: string): Promise<void> {
    const directory = process.env.PROOF_SCREENSHOT_DIR
    if (!directory) return
    mkdirSync(directory, { recursive: true })
    await page.screenshot({ path: `${directory}/${name}.png` })
  }

  async function captureAnalysisProof(page: Page, name: string): Promise<void> {
    const directory = process.env.PROOF_SCREENSHOT_DIR
    if (!directory) return
    mkdirSync(directory, { recursive: true })
    await analysisSection(page).screenshot({ path: `${directory}/${name}.png` })
  }

  test('S53 com a análise gravada mostra Resumo, conclusões numeradas, evidência com link, tabela, Recomendação, Confiança e "O que falta coletar"', async ({
    page,
    request,
  }) => {
    const projectId = await createLinkedinProject(request, 'full')
    await putLinkedinAnalysis(request, projectId, buildLinkedinAnalysisBody())
    await page.setViewportSize({ width: 1440, height: 900 })
    await openLinkedinPage(page, projectId)

    const analysis = analysisSection(page)
    await expect(analysis.getByRole('heading', { name: 'Análise', level: 2 })).toBeVisible()
    await expect(analysis.getByRole('heading', { name: 'Resumo', level: 3 })).toBeVisible()
    await expect(analysis.getByText('Publicam carrossel e texto curto, com ritmo semanal.')).toBeVisible()
    await expect(analysis.locator('[data-conclusao="1"]')).toContainText('Carrossel concentra as maiores reações.')
    await expect(analysis.locator('[data-conclusao="2"]')).toContainText('A frequência sobe às terças.')

    await expect(analysis.locator('[data-evidencia]')).toHaveCount(0)
    await analysis.locator('[data-conclusao="1"]').getByRole('button', { name: /1 evidência/ }).click()
    const evidenceLink = analysis.locator('[data-evidencia]').getByRole('link', { name: 'Ver post' })
    await expect(evidenceLink).toHaveAttribute('href', ANALYSIS_EVIDENCE_URL)
    await expect(evidenceLink).toHaveAttribute('rel', 'noopener noreferrer')

    await expect(analysis.locator(`[data-tabela="${ANALYSIS_TABLE_CAPTION}"]`)).toBeVisible()
    for (const title of ['Recomendação', 'Confiança e limites', 'O que falta coletar']) {
      await expect(analysis.getByRole('heading', { name: title, level: 3 })).toBeVisible()
    }
    const missingCard = analysis.locator('[data-falta="1"]')
    await expect(analysis.locator('[data-falta]')).toHaveCount(1)
    await expect(missingCard).toContainText('Impressões')
    await expect(missingCard).toContainText('Não aparecem na página pública.')
    await expect(missingCard).toContainText('Responde: Alcance real')
    await expect(missingCard).toHaveCSS('box-shadow', /rgba?\(.+\)/)
    await expect(stateNotice(page, 'parcial')).toHaveCount(0)
    await expect(stateNotice(page, 'desatualizada')).toHaveCount(0)
    await captureAnalysisProof(page, 'r35-analise-completa')
  })

  test('S54 sem análise gravada mostra o estado vazio com a instrução do passo 2, sem erro', async ({ page, request }) => {
    const projectId = await createLinkedinProject(request, 'full')
    await openLinkedinPage(page, projectId)

    await expect(stateNotice(page, 'vazio')).toContainText('A análise ainda não foi feita')
    await expect(analysisSection(page).getByRole('alert')).toHaveCount(0)
    await captureAnalysisProof(page, 'r35-analise-vazia')
  })

  test('S55 se a análise falha ao carregar mostra o erro e "Tentar de novo" carrega a análise', async ({ page, request }) => {
    const projectId = await createLinkedinProject(request, 'full')
    await putLinkedinAnalysis(request, projectId, buildLinkedinAnalysisBody())
    let isFailing = true
    await page.route(ANALYSIS_URL_PATTERN, async (route) => {
      if (isFailing) {
        await route.fulfill({
          status: 500,
          contentType: 'application/json',
          body: JSON.stringify({ error: { code: 'INTERNAL', message: 'Falhou' } }),
        })
        return
      }
      await route.continue()
    })
    await openLinkedinPage(page, projectId)

    await expect(stateNotice(page, 'erro')).toContainText('Não foi possível carregar a análise.')
    await captureAnalysisProof(page, 'r35-analise-erro')

    isFailing = false
    await analysisSection(page).getByRole('button', { name: 'Tentar de novo' }).click()

    await expect(analysisSection(page).locator('[data-conclusao="1"]')).toBeVisible()
    await expect(stateNotice(page, 'erro')).toHaveCount(0)
  })

  test('S56 análise que cobre menos concorrentes e é mais antiga que a coleta mostra os avisos "parcial" e "desatualizada"', async ({
    page,
    request,
  }) => {
    const projectId = await createLinkedinProject(request, 'full')
    const names = FIXTURES.competitors.map((competitor) => competitor.name)
    await putLinkedinAnalysis(
      request,
      projectId,
      buildLinkedinAnalysisBody({
        collectedAt: '2026-11-01',
        competitors: names.slice(0, 3),
        missingCompetitors: names.slice(3),
        competitorReports: [],
      }),
    )
    await openLinkedinPage(page, projectId)

    await expect(stateNotice(page, 'parcial')).toContainText(`cobre 3 de ${names.length} concorrentes aprovados`)
    await expect(stateNotice(page, 'parcial')).toContainText(`faltam ${names.slice(3).join(', ')}`)
    await expect(stateNotice(page, 'desatualizada')).toContainText('Há coleta mais nova (06/12) que a análise (01/11)')
    await expect(analysisSection(page).locator('[data-conclusao="1"]')).toBeVisible()
    await captureAnalysisProof(page, 'r35-analise-avisos')
  })

  test('S57 o chip da navegação rola até a parte e a seção Análise vem antes dos concorrentes', async ({ page, request }) => {
    const projectId = await createLinkedinProject(request, 'full')
    await putLinkedinAnalysis(request, projectId, buildLinkedinAnalysisBody())
    await page.setViewportSize({ width: 1440, height: 700 })
    await openLinkedinPage(page, projectId)

    const analysis = analysisSection(page)
    const part = analysis.locator('[data-parte="premissas"]')
    await expect(analysis.locator('[data-conclusao="1"]')).toBeVisible()
    const analysisBox = await analysis.boundingBox()
    const competitorTabsBox = await page.getByRole('navigation', { name: TABS_NAME }).boundingBox()
    expect(analysisBox).not.toBeNull()
    expect(competitorTabsBox).not.toBeNull()
    expect((analysisBox?.y ?? 0) + (analysisBox?.height ?? 0)).toBeLessThanOrEqual(competitorTabsBox?.y ?? 0)

    await expect(part).not.toBeInViewport()
    await analysis.getByRole('navigation', { name: 'Partes da análise' }).getByRole('button', { name: 'Premissas' }).click()
    await expect(part).toBeInViewport()
  })
  test('S61 a barra de navegação fica fixa no topo ao rolar a página e o item ativo muda com a parte', async ({ page, request }) => {
    const projectId = await createLinkedinProject(request, 'full')
    await putLinkedinAnalysis(request, projectId, buildLinkedinAnalysisBody())
    await page.setViewportSize({ width: 1440, height: 700 })
    await openLinkedinPage(page, projectId)

    const bar = page.getByRole('navigation', { name: CHAPTERS_NAME }).locator('..')
    const barItem = (name: string) => bar.getByRole('button', { name, exact: true })
    const barHeight = (await bar.boundingBox())?.height ?? 0
    await expect(bar).toBeVisible()
    await expect(barItem('Resumo')).toHaveAttribute('aria-current', 'true')

    await barItem('Recomendação').click()
    const recommendation = analysisSection(page).locator('[data-parte="recomendacao"]')
    await expect(recommendation).toBeInViewport()
    await expect(recommendation).toBeFocused()
    await expect(barItem('Recomendação')).toHaveAttribute('aria-current', 'true')
    await expect(barItem('Resumo')).not.toHaveAttribute('aria-current')
    await expect.poll(async () => (await bar.boundingBox())?.y).toBe(0)
    await expect
      .poll(async () => (await recommendation.getByRole('heading', { level: 3 }).boundingBox())?.y ?? 0)
      .toBeGreaterThanOrEqual(barHeight)
    await captureViewportProof(page, 'r39-barra-recomendacao')

    await barItem('Premissas').click()
    await expect(analysisSection(page).locator('[data-parte="premissas"]')).toBeInViewport()
    await expect(barItem('Premissas')).toHaveAttribute('aria-current', 'true')
    await expect(barItem('Recomendação')).not.toHaveAttribute('aria-current')
    await expect.poll(async () => (await bar.boundingBox())?.y).toBe(0)
    await captureViewportProof(page, 'r39-barra-premissas')

    for (const viewport of NARROW_VIEWPORTS) {
      await page.setViewportSize(viewport)
      await page.evaluate(() => window.scrollTo(0, 0))
      await barItem('Recomendação').click()
      await expect.poll(async () => Math.round((await recommendation.boundingBox())!.y)).toBeLessThanOrEqual(NARROW_SCROLL_MARGIN)

      const barBox = (await bar.boundingBox())!
      const headingBox = (await recommendation.getByRole('heading', { level: 3 }).boundingBox())!
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)
      expect(Math.abs(barBox.y), `${viewport.width} px`).toBeLessThanOrEqual(1)
      expect(headingBox.y, `${viewport.width} px`).toBeGreaterThanOrEqual(barBox.y + barBox.height)
      expect(overflow, `${viewport.width} px`).toBeLessThanOrEqual(0)
    }
  })

  test('S62 sem análise gravada a barra de navegação não aparece', async ({ page, request }) => {
    const projectId = await createLinkedinProject(request, 'full')
    await openLinkedinPage(page, projectId)

    await expect(stateNotice(page, 'vazio')).toBeVisible()
    await expect(page.getByRole('navigation', { name: CHAPTERS_NAME })).toHaveCount(0)
  })
})
