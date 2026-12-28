import { expect, test, type APIRequestContext, type Locator, type Page } from '@playwright/test'
import {
  answerOpenInstagramQuestionsViaApi,
  createInstagramDemoProjectViaApi,
  findCompetitorIdViaApi,
  instagramCollectionsUrl,
  openInstagramCollectionViaApi,
  reelUrl,
  saveInstagramPostViaApi,
  saveInstagramSessionViaApi,
} from '@e2e/helpers/instagram-api'
import { createInstagramComparisonsDemoProjectViaApi } from '@e2e/helpers/instagram-comparisons-api'
import {
  approveCompetitorsViaApi,
  createProjectViaApi,
  saveChannelViaApi,
  saveCompetitorsViaApi,
  type ChannelAnalysisInput,
} from '@e2e/helpers/project-api'
import {
  expectPanelAboveBar,
  expectStepsStacked,
  findStep,
  measureInPlace,
} from '@e2e/helpers/research-panel'
import { seoTabBar } from '@e2e/helpers/seo-tabs'
import {
  INSTAGRAM_DEMO_BRAND,
  INSTAGRAM_DEMO_CODES,
  INSTAGRAM_DEMO_PAGES,
} from '../../../http/scripts/seed-demo-instagram'
import {
  INSTAGRAM_COMPARISONS_DEMO_PAGE_URL,
  INSTAGRAM_COMPARISONS_DEMO_SUBJECT,
} from '../../../http/scripts/seed-demo-instagram-comparisons'

const COMPETITOR_NAME = 'Fireflies'
const COMPETITOR_HANDLE = 'fireflies_ai'
const FIRST_STARTED_AT = '2026-03-10'
const SECOND_STARTED_AT = '2026-04-20'
const THIRD_STARTED_AT = '2026-05-15'
const BRAND_CODE = 'DAAAAAAAAA1'
const UNCONFIRMED_CODE = 'DEEEEEEEEE5'
const UNCONFIRMED_REASON = `Anotação inventada, vista em https://exemplo.invalid/${'semespaco'.repeat(20)}`
const CREATOR_CODE = 'DBBBBBBBBB2'
const CREATOR_HANDLE = 'maria.reunioes'
const EMPTY_TEXT = 'Nenhuma pesquisa avançada do Instagram gravada ainda.'
const CHAPTERS_NAME = 'Capítulos da pesquisa'
const ROUND_NAME = 'Rodada'
const ANCHORED_CHAPTER_ID = 'concorrentes'
const ONE_LINE_BAR_HEIGHT = 49
const NARROW_VIEWPORTS = [
  { width: 600, height: 900 },
  { width: 390, height: 844 },
]
const WIDE_VIEWPORTS = [
  { width: 1280, height: 800 },
  { width: 1366, height: 768 },
]
const ANCHOR_VIEWPORTS = [
  { viewport: { width: 1366, height: 768 }, scrollMargin: 64 },
  { viewport: { width: 390, height: 844 }, scrollMargin: 96 },
]
const ANALYSIS: ChannelAnalysisInput = {
  score: 7,
  rationale: 'O concorrente publica vídeos curtos sobre atas toda semana',
  bestContent: { type: 'Vídeo curto', evidence: 'Os vídeos de ata puxam mais comentários', basis: 'fact' },
  findings: [
    {
      competitor: COMPETITOR_NAME,
      aspect: 'format',
      kind: 'fact',
      statement: 'Publica vídeos curtos',
      url: 'https://fireflies.ai',
      excerpt: 'Vídeos curtos sobre atas',
      tool: 'browser',
    },
  ],
}

test('leva a coleta do Instagram dos prompts ao acervo, aos filtros e à troca de coleta', async ({ page, request }) => {
  const project = await createProjectWithCompetitor(request)
  await page.goto(`/projects/${project.id}/channels/instagram`)
  await expect(page.getByText(EMPTY_TEXT)).toBeVisible()

  await expect(page.getByRole('button', { name: 'Marque o aviso para copiar o 1' })).toBeDisabled()
  const claudePrompt = await copyPrompt(page, 'Copiar prompt 2')
  expect(claudePrompt).toContain('ETAPA 2 DE 2 (Claude Code)')
  expect(claudePrompt).toContain(instagramCollectionsUrl(project.id))
  await page.getByRole('checkbox', { name: 'Li o aviso (libera o prompt do Grok)' }).check()
  const grokPrompt = await copyPrompt(page, 'Copiar prompt 1')
  expect(grokPrompt).toContain('ETAPA 1 DE 2 (Grok)')
  expect(grokPrompt).toContain(instagramCollectionsUrl(project.id))
  expect(grokPrompt).toContain(`POST ${instagramCollectionsUrl(project.id)}`)
  expect(claudePrompt).toContain(`POST ${instagramCollectionsUrl(project.id)}`)

  const collectionId = await saveFirstPartViaApi(request, project.id)
  await page.reload()

  await expect(page.getByText(EMPTY_TEXT)).toBeHidden()
  const grok = findStep(page, '1 · Ler com a sua conta')
  await expect(grok.getByText('Parcial', { exact: true })).toBeVisible()
  await expect(grok.getByText('Tema transcrição: a busca parou')).toBeHidden()
  await grok.getByText('Ver detalhes', { exact: true }).click()
  await expect(grok.getByText('1 sessão · 1 de 120 páginas do Grok')).toBeVisible()
  await expect(grok.getByText('Tema transcrição: a busca parou')).toBeVisible()
  const measures = page.getByRole('list', { name: 'Medidas da coleta' })
  await expect(measures).toContainText('1 post no acervo')
  await expect(measures).toContainText('0 de 27 perguntas com resposta')
  await expect(page.getByRole('heading', { name: 'Acervo de posts por tema' })).toBeVisible()
  await expect(page.getByText('1 post real em 1 de 24 temas')).toBeVisible()
  await expect(page.getByRole('link', { name: `instagram.com/reel/${BRAND_CODE} ↗` }).first()).toHaveAttribute(
    'href',
    reelUrl(BRAND_CODE),
  )

  const claudeResumePrompt = await copyPrompt(page, 'Copiar prompt 2')
  await page.getByRole('checkbox', { name: 'Li o aviso (libera o prompt do Grok)' }).check()
  const grokResumePrompt = await copyPrompt(page, 'Copiar prompt 1')
  for (const prompt of [grokResumePrompt, claudeResumePrompt]) {
    expect(prompt).toContain(`id ${collectionId}, data de início ${FIRST_STARTED_AT}`)
    expect(prompt).not.toContain(`POST ${instagramCollectionsUrl(project.id)}`)
    expect(prompt).toContain(`Contas confirmadas: (1) @${COMPETITOR_HANDLE}`)
    expect(prompt).toContain('Páginas de hashtag com links lidos: (1) #meetingminutes')
    expect(prompt).toContain('etapa 1: Tema transcrição (a busca parou)')
  }
  expect(grokResumePrompt).toContain(`${instagramCollectionsUrl(project.id)}/${collectionId}/steps/1/sessions/2`)
  expect(grokResumePrompt).toContain('Grok, Instagram com login: restam 119 de 120 páginas (1 usadas).')
  expect(claudeResumePrompt).toContain('Posts já gravados: 1 no acervo')

  await saveRestViaApi(request, project.id, collectionId)
  await page.reload()

  await expect(grok.getByText('Feito', { exact: true })).toBeVisible()
  await grok.getByText('Ver detalhes', { exact: true }).click()
  await expect(grok.getByText(/^O que falta no/)).toHaveCount(0)
  const claude = findStep(page, '2 · Assistir e analisar')
  await expect(claude.getByText('Parcial', { exact: true })).toBeVisible()
  await claude.getByText('Ver prompt', { exact: true }).click()
  await expect(claude.getByText(/^respostas: /)).toBeVisible()
  await expect(measures).toContainText('2 posts no acervo')
  await expect(page.getByText('2 posts reais em 2 de 24 temas')).toBeVisible()

  await page.getByLabel('Idioma', { exact: true }).selectOption('pt')
  await expect(page.getByText('1 post com este filtro')).toBeVisible()
  await expect(page.getByRole('button', { name: 'abrir o post' })).toHaveCount(1)

  const post = page.getByRole('listitem').filter({ has: page.getByRole('button', { name: 'abrir o post' }) })
  await post.getByRole('button', { name: 'abrir o post' }).click()
  const openPost = page.getByRole('listitem').filter({ has: page.getByRole('button', { name: 'fechar o post' }) })
  await expect(openPost.getByRole('region', { name: 'Lido na página' })).toContainText('Abre pelo problema da ata')
  await expect(openPost.getByRole('region', { name: 'Leitura do Claude' })).toContainText('Mostra o resultado cedo')
  await expect(openPost).toContainText(`@${CREATOR_HANDLE}`)
  await expect(openPost.getByRole('link', { name: `instagram.com/reel/${CREATOR_CODE} ↗` })).toHaveAttribute(
    'href',
    reelUrl(CREATOR_CODE),
  )

  await page.getByRole('button', { name: 'limpar filtros e voltar aos temas' }).click()
  await expect(page.getByText('1 post com este filtro')).toBeHidden()
  await expect(page.getByLabel('Idioma', { exact: true })).not.toHaveValue('pt')

  const secondCollectionId = await openInstagramCollectionViaApi(request, project.id, {
    startedAt: SECOND_STARTED_AT,
    startNew: true,
  })
  await page.reload()

  const research = page.locator('[data-collection]')
  await expect(research).toHaveAttribute('data-collection', secondCollectionId)
  await expect(measures).toContainText('0 posts no acervo')
  await expect(grok.getByText('Próximo passo')).toBeVisible()

  const round = page.getByRole('combobox', { name: ROUND_NAME })
  await expect(round.getByRole('option')).toHaveCount(2)
  await expect(round).toHaveValue(secondCollectionId)
  await round.selectOption(collectionId)

  await expect(research).toHaveAttribute('data-collection', collectionId)
  await expect(page).toHaveURL(new RegExp(`\\?collection=${collectionId}$`))
  await expect(measures).toContainText('2 posts no acervo')
})

test('deixa os cards no topo e baixos sem coleta, com a primeira parte e completo', async ({ page, request }) => {
  const project = await createProjectWithCompetitor(request)
  const acceptance = page.getByRole('checkbox', { name: 'Li o aviso (libera o prompt do Grok)' })
  await page.goto(`/projects/${project.id}/channels/instagram`)
  await expect(page.getByText(EMPTY_TEXT)).toBeVisible()
  const emptyBox = await measureInPlace(page)
  await acceptance.check()
  await measureInPlace(page, emptyBox)

  const collectionId = await saveFirstPartViaApi(request, project.id)
  await page.reload()
  await expect(page.locator('[data-collection]')).toHaveAttribute('data-collection', collectionId)
  const bar = page.getByRole('navigation', { name: CHAPTERS_NAME }).locator('..')
  await expectPanelAboveBar(page, emptyBox, bar)

  await saveRestViaApi(request, project.id, collectionId)
  await page.reload()
  await expect(findStep(page, '1 · Ler com a sua conta').getByText('Feito', { exact: true })).toBeVisible()
  await expectPanelAboveBar(page, emptyBox, bar)
  await acceptance.check()
  await expectPanelAboveBar(page, emptyBox, bar)
  await expectStepsStacked(page)

  await answerOpenInstagramQuestionsViaApi(request, project.id, collectionId)
  await page.goto(`/projects/${project.id}/channels/instagram`)
  for (const title of ['1 · Ler com a sua conta', '2 · Assistir e analisar']) {
    await expect(findStep(page, title).getByText('Feito', { exact: true })).toBeVisible()
  }
  await expectPanelAboveBar(page, emptyBox, bar)
  await acceptance.check()
  await expectPanelAboveBar(page, emptyBox, bar)
})

test('escolhe a terceira coleta dentro da barra, com a página rolada', async ({ page, request }) => {
  const project = await createProjectWithCompetitor(request)
  const oldestCollectionId = await openInstagramCollectionViaApi(request, project.id, { startedAt: FIRST_STARTED_AT })
  for (const startedAt of [SECOND_STARTED_AT, THIRD_STARTED_AT]) {
    await openInstagramCollectionViaApi(request, project.id, { startedAt, startNew: true })
  }
  await page.setViewportSize({ width: 1366, height: 768 })
  await page.goto(`/projects/${project.id}/channels/instagram`)

  const bar = page.getByRole('navigation', { name: CHAPTERS_NAME }).locator('..')
  const round = bar.getByRole('combobox', { name: ROUND_NAME })
  await expect(round.getByRole('option')).toHaveCount(3)
  await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight / 2))
  await expect.poll(async () => (await bar.boundingBox())?.y).toBe(0)
  await expect(round).toBeInViewport({ ratio: 1 })
  await round.click({ trial: true })
  await round.selectOption(oldestCollectionId)

  await expect(page).toHaveURL(new RegExp(`\\?collection=${oldestCollectionId}$`))
  await expect(page.locator('[data-collection]')).toHaveAttribute('data-collection', oldestCollectionId)
})

test('mantém marcado o atalho clicado até a pessoa rolar a página', async ({ page, request }) => {
  const project = await createProjectWithCompetitor(request)
  await openInstagramCollectionViaApi(request, project.id, { startedAt: FIRST_STARTED_AT })
  await page.setViewportSize({ width: 1366, height: 768 })
  await page.goto(`/projects/${project.id}/channels/instagram`)
  const chapters = page.getByRole('navigation', { name: CHAPTERS_NAME })
  const creators = chapters.getByRole('button', { name: 'Criadores' })

  await creators.click()
  await waitForScrollToStop(page)

  await expect(creators).toHaveAttribute('aria-current', 'true')

  await page.mouse.wheel(0, -2000)

  await expect(creators).not.toHaveAttribute('aria-current')
})

test('mantém a barra presa e o título abaixo dela em telas estreitas, sem rolagem lateral', async ({ page, request }) => {
  await openInstagramDemo(page, request)
  const bar = page.getByRole('navigation', { name: CHAPTERS_NAME }).locator('..')
  const library = page.locator('#acervo')
  const title = library.getByRole('heading', { name: 'Acervo de posts por tema' })

  for (const viewport of NARROW_VIEWPORTS) {
    await page.setViewportSize(viewport)
    await page.evaluate(() => window.scrollTo(0, 0))
    await bar.getByRole('button', { name: 'Acervo', exact: true }).click()
    await expect.poll(async () => Math.round((await library.boundingBox())!.y)).toBeLessThanOrEqual(96)

    const barBox = (await bar.boundingBox())!
    const titleBox = (await title.boundingBox())!
    expect(Math.abs(barBox.y), `${viewport.width} px`).toBeLessThanOrEqual(1)
    expect(titleBox.y, `${viewport.width} px`).toBeGreaterThanOrEqual(barBox.y + barBox.height)
    expect(await measurePageOverflow(page), `${viewport.width} px`).toBeLessThanOrEqual(0)
    await expect(bar.getByRole('combobox', { name: ROUND_NAME })).toBeInViewport({ ratio: 1 })
  }
})

test('mantém a barra em uma linha, com o item atual inteiro, em telas largas', async ({ page, request }) => {
  await openInstagramDemo(page, request)
  const chapters = page.getByRole('navigation', { name: CHAPTERS_NAME })
  const bar = chapters.locator('..')
  const round = bar.getByRole('combobox', { name: ROUND_NAME })
  await expect(chapters.getByRole('button')).toHaveCount(10)

  for (const viewport of WIDE_VIEWPORTS) {
    await page.setViewportSize(viewport)
    for (const item of await chapters.getByRole('button').all()) {
      await item.evaluate((element: HTMLElement) => element.click())
      await expect(item).toHaveAttribute('aria-current', 'true')
      await expect.poll(() => isWhollyInside(item, chapters), `${viewport.width} px`).toBe(true)
    }

    const barBox = (await bar.boundingBox())!
    const sideBox = (await bar.locator('[data-secao="barra"]').boundingBox())!
    expect(barBox.height, `${viewport.width} px`).toBeLessThanOrEqual(ONE_LINE_BAR_HEIGHT)
    expect(sideBox.height, `${viewport.width} px`).toBeLessThanOrEqual(ONE_LINE_BAR_HEIGHT)
    expect(await measurePageOverflow(page), `${viewport.width} px`).toBeLessThanOrEqual(0)
    await expect(round).toBeInViewport({ ratio: 1 })
  }
})

test('abre com a âncora de uma parte e a mostra abaixo da barra', async ({ page, request }) => {
  const project = await createInstagramDemoProjectViaApi(request)

  for (const { viewport, scrollMargin } of ANCHOR_VIEWPORTS) {
    await page.setViewportSize(viewport)
    await page.goto('about:blank')
    await page.goto(`/projects/${project.id}/channels/instagram#${ANCHORED_CHAPTER_ID}`)
    const bar = page.getByRole('navigation', { name: CHAPTERS_NAME }).locator('..')
    const chapter = page.locator(`#${ANCHORED_CHAPTER_ID}`)
    await expect(chapter).toBeFocused()
    await expect(bar.getByRole('button')).toHaveCount(10)
    await page.evaluate(() => document.fonts.ready)
    await expect.poll(async () => Math.abs((await chapter.boundingBox())!.y - scrollMargin)).toBeLessThanOrEqual(2)

    const barBox = (await bar.boundingBox())!
    const titleBox = (await chapter.getByRole('heading').first().boundingBox())!
    expect(Math.abs(barBox.y), `${viewport.width} px`).toBeLessThanOrEqual(1)
    expect(titleBox.y, `${viewport.width} px`).toBeGreaterThanOrEqual(barBox.y + barBox.height)
  }
})

test('mostra num bloco fechado, com link, o post gravado sem tema confirmado', async ({ page, request }) => {
  const project = await createProjectWithCompetitor(request)
  const collectionId = await openInstagramCollectionViaApi(request, project.id, { startedAt: FIRST_STARTED_AT })
  const post = {
    accountType: 'creator',
    language: 'pt',
    publishedAt: '2026-03-02',
    topic: 'ai-meeting-notes',
    likes: 40,
    firstSentence: 'Frase inventada do exemplo',
  } as const
  await saveInstagramPostViaApi(request, project.id, collectionId, { ...post, code: BRAND_CODE, account: CREATOR_HANDLE })
  await saveInstagramPostViaApi(request, project.id, collectionId, {
    ...post,
    code: UNCONFIRMED_CODE,
    account: 'conta.ficticia',
    unconfirmedReason: UNCONFIRMED_REASON,
  })
  await page.goto(`/projects/${project.id}/channels/instagram`)

  await expect(page.getByRole('list', { name: 'Medidas da coleta' })).toContainText('1 post no acervo')
  await expect(page.getByText('1 fora do acervo').first()).toBeVisible()
  const block = page.getByRole('group').filter({ hasText: 'Posts sem tema confirmado' })
  const link = block.getByRole('link', { name: `instagram.com/reel/${UNCONFIRMED_CODE} ↗` })
  await expect(block).toBeVisible()
  await expect(link).toBeHidden()

  await block.getByText('Posts sem tema confirmado').click()

  await expect(link).toBeVisible()
  await expect(link).toHaveAttribute('href', reelUrl(UNCONFIRMED_CODE))
  await expect(block.getByText('tema não confirmado', { exact: true })).toBeVisible()
  await expect(block.getByText(`anotação da coleta: ${UNCONFIRMED_REASON}`)).toBeVisible()
  await page.setViewportSize({ width: 600, height: 900 })
  expect(await block.evaluate((element) => element.scrollWidth - element.clientWidth)).toBe(0)
})

test('mantém a análise inicial, o menu, os outros canais e o SEO', async ({ page, request }) => {
  const project = await createProjectWithCompetitor(request)
  await page.goto(`/projects/${project.id}/channels/instagram`)

  const menu = page.getByRole('navigation', { name: 'Projeto' })
  await expect(menu.getByRole('link', { name: /Instagram/ })).toHaveAttribute('aria-current', 'page')
  await expect(menu.getByRole('link', { name: /LinkedIn/ })).not.toHaveAttribute('aria-current', 'page')
  await expect(menu.getByRole('link', { name: /Instagram/ })).toHaveText(/^–\s*Instagram/)
  const tabs = page.getByRole('navigation', { name: 'Abas do Instagram' })
  await tabs.getByRole('link', { name: 'Pesquisa inicial' }).click()
  await expect(page).toHaveURL(`/projects/${project.id}/channels/instagram/pesquisa-inicial`)
  await expect(page.getByText('Este canal ainda não foi coletado.')).toBeVisible()

  await page.goto(`/projects/${project.id}/channels/instagram/analise-inicial`)
  await expect(page).toHaveURL(`/projects/${project.id}/channels/instagram/pesquisa-inicial`)

  await saveChannelViaApi(request, project.id, 'instagram', ANALYSIS)
  await page.reload()
  await expect(menu.getByRole('link', { name: /Instagram/ })).toHaveText(/^7\s*Instagram/)
  const score = page.getByRole('region', { name: 'Nota do canal' })
  await expect(score.getByLabel(`Nota ${ANALYSIS.score} de 10`)).toBeVisible()
  await expect(score.getByText(ANALYSIS.rationale)).toBeVisible()
  const bestContent = page.getByRole('region', { name: 'O que performa melhor' })
  await expect(bestContent.getByText(ANALYSIS.bestContent.type, { exact: true })).toBeVisible()
  await expect(bestContent.getByText(ANALYSIS.bestContent.evidence)).toBeVisible()
  const findings = page.getByRole('region', { name: 'Achados' })
  const [finding] = ANALYSIS.findings
  await expect(findings.getByText(finding.statement, { exact: true })).toBeVisible()
  await expect(findings.getByText(finding.excerpt!, { exact: true })).toBeVisible()
  await expect(findings.getByRole('link', { name: finding.url! })).toHaveAttribute('href', finding.url!)

  await page.goto(`/projects/${project.id}/channels/youtube`)
  const youtubeTitle = page.getByText('Redes sociais / YouTube').locator('..')
  await expect(youtubeTitle.getByRole('heading', { name: 'YouTube', level: 1 })).toBeVisible()
  await expect(page.getByText(EMPTY_TEXT)).toBeHidden()
  await expect(tabs).toBeHidden()

  await page.goto(`/projects/${project.id}/channels/seo`)
  await expect(page.getByRole('heading', { name: 'SEO', level: 1, exact: true })).toBeVisible()
  await expect(seoTabBar(page).getByRole('link', { name: 'Calendário', exact: true })).toHaveAttribute('aria-current', 'page')
})

test('abre a pesquisa com etapas, achados, resumo, acervo e capítulos nessa ordem', async ({ page, request }) => {
  await openInstagramDemo(page, request)

  await expect(page.getByRole('heading', { level: 2 })).toHaveText([
    'Status da pesquisa e próximo passo',
    'O que 4 posts reais mostram',
    'Resumo',
    'Acervo de posts por tema',
    'Mercado',
    'Clientes',
    'Concorrentes',
    'Canal',
    'Conteúdo',
    'Criadores',
    'Oportunidades',
  ])
  await expect(page.getByText('Ata e transcrição dominam')).toBeVisible()
  await expect(page.getByText('Mostrar a ata pronta é o caminho mais visto no exemplo')).toBeVisible()
})

test('mostra a certeza e o que faltou na 3.1 e o motivo da 3.2 sem resposta', async ({ page, request }) => {
  await openInstagramDemo(page, request)

  const answered = findQuestion(page, /3\.1/)
  await expect(answered.getByText('A conta da marca publicou 1 de 2 vídeos sobre ela na amostra de exemplo')).toBeVisible()
  await expect(answered.getByText(/certeza baixa\./)).toBeVisible()
  await expect(answered.getByText('O que não deu para saber')).toBeVisible()
  await expect(
    answered.getByRole('listitem').filter({ hasText: 'Quanto a conta investe em anúncio' }),
  ).toContainText('motivo: Nenhuma página lida informa · nenhuma etapa responde')

  const unanswered = page.locator('#pergunta-3\\.2')
  await expect(unanswered.getByText('sem resposta', { exact: true })).toBeVisible()
  await unanswered.getByText('Ver a resposta').click()
  await expect(unanswered.getByRole('listitem').filter({ hasText: 'Se o resultado se repete' })).toContainText(
    'motivo: A aba de vídeos da marca não foi lida · etapa 1 · Grok',
  )
})

test('abre o post de uma fonte do Instagram e aponta a página de uma fonte de fora', async ({ page, request }) => {
  await openInstagramDemo(page, request)
  const question = findQuestion(page, /3\.1/)

  await expect(question.getByRole('link', { name: `${INSTAGRAM_DEMO_BRAND} ↗`, exact: true })).toHaveAttribute(
    'href',
    INSTAGRAM_DEMO_PAGES.pricing,
  )
  const post = question
    .getByRole('listitem')
    .filter({ has: page.getByRole('link', { name: new RegExp(INSTAGRAM_DEMO_CODES.citing) }) })
    .filter({ has: page.getByRole('button', { name: 'abrir o post' }) })
  await post.getByRole('button', { name: 'abrir o post' }).click()

  await expect(question.getByRole('region', { name: 'Lido na página' })).toContainText(
    'Comente ata que eu mando o passo a passo',
  )
  await expect(question.getByRole('region', { name: 'Leitura do Claude' })).toContainText('Mostra o resultado cedo')
})

test('abre a ficha da marca pela 3.1 e volta à pergunta', async ({ page, request }) => {
  await openInstagramDemo(page, request)

  await page
    .getByRole('navigation', { name: 'Fichas das marcas' })
    .getByRole('link', { name: INSTAGRAM_DEMO_BRAND })
    .click()

  const summary = page.getByRole('region', { name: `${INSTAGRAM_DEMO_BRAND} no Instagram` })
  await expect(summary.getByText('154 mil', { exact: true })).toBeVisible()
  await expect(summary.getByText('lido em 10/03/2026')).toBeVisible()
  await expect(page.getByRole('region', { name: 'Posts da conta' })).toContainText('1 post desta conta gravado')
  await expect(page.getByRole('region', { name: `Outras contas que citam a ${INSTAGRAM_DEMO_BRAND}` })).toContainText(
    '1 post de outra conta com esta marca anotada',
  )
  await expect(
    page
      .getByRole('region', { name: 'O que ainda não foi medido' })
      .getByRole('listitem')
      .filter({ hasText: 'Trustpilot' }),
  ).toContainText('nenhuma página gravada traz este dado')

  await page.getByRole('link', { name: 'Voltar à pesquisa' }).click()

  await expect(page).toHaveURL(/#pergunta-3\.1$/)
  await expect(page.getByRole('heading', { name: /3\.1/ })).toBeInViewport()
})

test('filtra o acervo pelos posts da resposta 5.1 e limpa o filtro', async ({ page, request }) => {
  await openInstagramDemo(page, request)
  const library = page.getByRole('region', { name: 'Acervo de posts por tema' })

  await findQuestion(page, /5\.1/).getByRole('button', { name: 'ver os 3 posts desta resposta' }).click()

  await expect(library.getByText('3 posts com este filtro')).toBeVisible()
  await expect(library.getByRole('button', { name: 'abrir o post' })).toHaveCount(3)
  await expect(library.getByRole('link', { name: new RegExp(INSTAGRAM_DEMO_CODES.brand) })).toHaveCount(0)

  await library.getByRole('button', { name: 'limpar filtros e voltar aos temas' }).click()

  await expect(library.getByText('3 posts com este filtro')).toBeHidden()
  await expect(library.getByText(/^4 posts reais em /)).toBeVisible()
})

test('mostra na 5.3 o que aparece mais entre os melhores e abre o acervo pela abertura', async ({ page, request }) => {
  await openInstagramComparisonsDemo(page, request)
  const comparison = findComparison(page, '5.3')

  await expect(
    comparison.getByText('20 vídeos de marca comparáveis (20 assistidos): 6 entre os melhores e 14 entre os comuns.'),
  ).toBeVisible()
  await expect(
    comparison.getByText(
      'abertura pergunta: aparece mais entre os melhores. 5 de 6 entre os melhores, 2 de 14 entre os comuns. Resultado típico: 2,6 vezes o normal. 4 de 7 são da Ata Clara.',
    ),
  ).toBeVisible()
  const openings = comparison.getByRole('table', { name: 'Como os vídeos abrem' })
  await expect(openings.getByRole('row', { name: /^pergunta / })).toContainText(
    '7 vídeos · 5 de 6 entre os melhores · 2 de 14 entre os comuns · 2,6 vezes o normal',
  )
  await expect(openings.getByText('Ata Clara: 4 · Nota Viva: 3')).toBeVisible()

  await openings.getByRole('button', { name: 'abertura pergunta: ver os 7 posts no acervo' }).click()

  const library = page.getByRole('region', { name: 'Acervo de posts por tema' })
  await expect(library.getByText('7 posts com este filtro')).toBeVisible()
  await expect(library.getByRole('button', { name: 'abrir o post' })).toHaveCount(7)
})

test('compara na 5.2 os vídeos com e sem produto', async ({ page, request }) => {
  await openInstagramComparisonsDemo(page, request)
  const table = findComparison(page, '5.2').getByRole('table', { name: 'Vídeos com e sem o produto' })

  for (const name of [
    'sem produto 6 2 0,6 (5 vídeos) 10 (6 vídeos) não dá para dizer (0 comentários lidos)',
    'produto só no fim 5 1 0,8 (5 vídeos) 20 (5 vídeos) não dá para dizer (0 comentários lidos)',
    'produto antes do fim 11 3 1,8 (10 vídeos) 30 (11 vídeos) 40% (8 de 20 lidos)',
  ]) {
    await expect(table.getByRole('row', { name, exact: true })).toBeVisible()
  }
})

test('separa na 5.5 português e inglês, com exemplo por linha', async ({ page, request }) => {
  await openInstagramComparisonsDemo(page, request)
  const comparison = findComparison(page, '5.5')
  const languages = [
    {
      heading: 'Em português: 11 posts lidos do acervo e das marcas',
      table: 'Posts em português',
      rows: [
        'formato vídeo 10 de 10 posts de marca',
        'tom humor 6 de 11 vídeos assistidos',
        'tom didático 5 de 11 vídeos assistidos',
        'tipo de vídeo encenação 5 de 11 vídeos assistidos',
        'tipo de vídeo demonstração 5 de 11 vídeos assistidos',
        'tipo de vídeo pessoa falando para a câmera 1 de 11 vídeos assistidos',
        'quem aparece uma pessoa 11 de 11 vídeos assistidos',
      ],
    },
    {
      heading: 'Em inglês: 11 posts lidos do acervo e das marcas',
      table: 'Posts em inglês',
      rows: [
        'formato vídeo 10 de 10 posts de marca',
        'tom didático 5 de 11 vídeos assistidos',
        'tom comercial 5 de 11 vídeos assistidos',
        'tom inspirador 1 de 11 vídeos assistidos',
        'tipo de vídeo tutorial 5 de 11 vídeos assistidos',
        'tipo de vídeo demonstração 5 de 11 vídeos assistidos',
        'tipo de vídeo depoimento 1 de 11 vídeos assistidos',
        'quem aparece uma pessoa 11 de 11 vídeos assistidos',
      ],
    },
  ]

  for (const language of languages) {
    await expect(comparison.getByText(language.heading)).toBeVisible()
    const table = comparison.getByRole('table', { name: language.table })
    const examples = table.getByRole('link', { name: 'ver post ↗' })
    await expect(examples).toHaveCount(language.rows.length)
    for (const row of language.rows) {
      await expect(
        table.getByRole('row', { name: `${row} ver post ↗`, exact: true }).getByRole('link'),
      ).toHaveAttribute('href', /^https:\/\/www\.instagram\.com\/reel\/[\w-]+\/$/)
    }
  }
})

test('mostra na 7.1 o assunto com pouca oferta e na 7.2 a abertura cheia', async ({ page, request }) => {
  await openInstagramComparisonsDemo(page, request)
  const scarce = findComparison(page, '7.1')
  const gap = scarce.getByRole('list', { name: 'Assuntos com pouca oferta' }).getByRole('listitem')

  await expect(gap).toHaveCount(1)
  for (const text of [
    INSTAGRAM_COMPARISONS_DEMO_SUBJECT,
    'Procura: 5 menções em 2 fontes',
    'Oferta: 1 de 22 posts do acervo',
    'Quem já trata: @rita.atas.demo',
    'Resultado típico: poucos posts para concluir',
  ]) {
    await expect(gap).toContainText(text)
  }
  const page3Mentions = gap.getByRole('paragraph').filter({ hasText: '3 menções' })
  await expect(page3Mentions.getByRole('link', { name: 'ver página ↗' })).toHaveAttribute(
    'href',
    INSTAGRAM_COMPARISONS_DEMO_PAGE_URL,
  )
  await expect(scarce.getByText('22 de 22 posts do acervo com assunto anotado')).toBeVisible()

  const crowded = findComparison(page, '7.2')
  await expect(
    crowded.getByRole('table', { name: 'Assuntos e aberturas cheios' }).getByRole('row', {
      name: 'problema do público abertura Recaply, Meetloop, Nota Viva, Ata Clara 8 0,8',
      exact: true,
    }),
  ).toBeVisible()

  await crowded.getByRole('button', { name: 'abertura problema do público: ver os 8 posts no acervo' }).click()

  const library = page.getByRole('region', { name: 'Acervo de posts por tema' })
  await expect(library.getByText('8 posts com este filtro')).toBeVisible()
  await expect(library.getByRole('button', { name: 'abrir o post' })).toHaveCount(8)
})

test('com a demonstração pequena, diz o que falta em cada comparação sem tabela vazia', async ({ page, request }) => {
  await openInstagramDemo(page, request)

  const product = findComparison(page, '5.2')
  for (const name of [
    'sem produto 0 0 poucos posts para concluir poucos posts para concluir não dá para dizer (0 comentários lidos)',
    'produto antes do fim 4 3 poucos posts para concluir poucos posts para concluir não dá para dizer (2 comentários lidos)',
  ]) {
    await expect(product.getByRole('row', { name, exact: true })).toBeVisible()
  }
  await expect(
    findComparison(page, '5.3').getByText(
      'Poucos posts para concluir: 0 melhores e 0 comuns entre 0 vídeos de marca comparáveis (1 assistido). São precisos 5 de cada.',
    ),
  ).toBeVisible()
  const languages = findComparison(page, '5.5')
  await expect(languages.getByText('Em português: 2 posts lidos do acervo e das marcas')).toBeVisible()
  await expect(languages.getByText('Em inglês: 2 posts lidos do acervo e das marcas')).toBeVisible()
  const scarce = findComparison(page, '7.1')
  await expect(scarce.getByText('Nenhum espaço vazio com evidência suficiente.')).toBeVisible()
  await expect(scarce.getByRole('list', { name: 'Assuntos mais próximos' }).getByRole('listitem')).toHaveText([
    'gravação: tem 1 menção, são precisas 5; tem 1 fonte, são precisas 2; o acervo tem menos de 20 posts',
    'pedido do passo a passo: tem 1 menção, são precisas 5; tem 1 fonte, são precisas 2; o acervo tem menos de 20 posts',
  ])
  await expect(scarce.getByText('4 de 4 posts do acervo com assunto anotado')).toBeVisible()
  await expect(
    findComparison(page, '7.2').getByText(
      'Poucos posts para concluir: 0 vídeos de marca comparáveis; 0 com assunto e 0 com abertura anotados.',
    ),
  ).toBeVisible()

  const tables = page.getByRole('group', { name: /^Conta do app da pergunta/ }).getByRole('table')
  await expect(tables).toHaveCount(4)
  for (const table of await tables.all()) {
    await expect(table.locator('tbody tr')).not.toHaveCount(0)
  }
})

async function openInstagramDemo(page: Page, request: APIRequestContext): Promise<void> {
  const project = await createInstagramDemoProjectViaApi(request)
  await page.goto(`/projects/${project.id}/channels/instagram`)
}

async function openInstagramComparisonsDemo(page: Page, request: APIRequestContext): Promise<void> {
  const project = await createInstagramComparisonsDemoProjectViaApi(request)
  await page.goto(`/projects/${project.id}/channels/instagram`)
}

function findComparison(page: Page, questionId: string): Locator {
  return page.getByRole('group', { name: `Conta do app da pergunta ${questionId}` })
}

function findQuestion(page: Page, number: RegExp): Locator {
  return page.getByRole('listitem').filter({ has: page.getByRole('heading', { name: number }) })
}

async function createProjectWithCompetitor(request: APIRequestContext): Promise<{ id: string }> {
  const project = await createProjectViaApi(request)
  await saveCompetitorsViaApi(request, project.id, [{ name: COMPETITOR_NAME, role: 'main' }])
  await approveCompetitorsViaApi(request, project.id)
  return project
}

async function isWhollyInside(inner: Locator, outer: Locator): Promise<boolean> {
  const innerBox = (await inner.boundingBox())!
  const outerBox = (await outer.boundingBox())!
  return innerBox.x >= outerBox.x - 1 && innerBox.x + innerBox.width <= outerBox.x + outerBox.width + 1
}

function measurePageOverflow(page: Page): Promise<number> {
  return page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)
}

async function waitForScrollToStop(page: Page): Promise<void> {
  let previousOffset = -1
  await expect
    .poll(async () => {
      const offset = await page.evaluate(() => window.scrollY)
      const isStill = offset > 0 && offset === previousOffset
      previousOffset = offset
      return isStill
    })
    .toBe(true)
}

async function copyPrompt(page: Page, button: string): Promise<string> {
  await page.evaluate(() => navigator.clipboard.writeText(''))
  await page.getByRole('button', { name: button }).click()
  await expect.poll(() => readClipboard(page)).not.toBe('')
  return readClipboard(page)
}

function readClipboard(page: Page): Promise<string> {
  return page.evaluate(() => navigator.clipboard.readText())
}

async function saveFirstPartViaApi(request: APIRequestContext, projectId: string): Promise<string> {
  const competitorId = await findCompetitorIdViaApi(request, projectId, COMPETITOR_NAME)
  const id = await openInstagramCollectionViaApi(request, projectId, { startedAt: FIRST_STARTED_AT })
  await saveInstagramSessionViaApi(request, projectId, { id, startedAt: FIRST_STARTED_AT }, {
    step: 1,
    number: 1,
    readAt: `${FIRST_STARTED_AT}T10:00:00-03:00`,
    records: [
      { type: 'hashtag', tag: 'meetingminutes', topic: 'minutes-and-summary', language: 'en', status: 'approved', reason: null },
      {
        type: 'profile',
        handle: COMPETITOR_HANDLE,
        competitorId,
        confirmationEvidence: 'O site da marca leva a este perfil',
        language: 'en',
        followers: 1200,
        followersReadAt: FIRST_STARTED_AT,
        followersSource: 'https://fireflies.ai',
        notMeasured: {},
      },
      {
        type: 'link',
        origin: 'hashtag',
        source: 'meetingminutes',
        position: 1,
        format: 'video',
        link: reelUrl(BRAND_CODE),
        videoTabViews: 5400,
        videoTabViewsReason: null,
        openedVideo: null,
      },
    ],
    missing: [{ part: 'Tema transcrição', reason: 'a busca parou' }],
  })
  await saveInstagramPostViaApi(request, projectId, id, {
    code: BRAND_CODE,
    account: COMPETITOR_HANDLE,
    accountType: 'brand',
    language: 'en',
    publishedAt: FIRST_STARTED_AT,
    topic: 'minutes-and-summary',
    likes: 340,
    firstSentence: 'Stop writing meeting minutes by hand',
    speech: 'Stop writing meeting minutes by hand',
  })
  return id
}

async function saveRestViaApi(request: APIRequestContext, projectId: string, id: string): Promise<void> {
  const collection = { id, startedAt: FIRST_STARTED_AT }
  await saveInstagramSessionViaApi(request, projectId, collection, {
    step: 1,
    number: 2,
    readAt: `${FIRST_STARTED_AT}T11:00:00-03:00`,
    records: [
      {
        type: 'link',
        origin: 'hashtag',
        source: 'transcricao',
        position: 1,
        format: 'video',
        link: reelUrl(CREATOR_CODE),
        videoTabViews: null,
        videoTabViewsReason: 'Fora da aba de vídeos',
        openedVideo: null,
      },
    ],
  })
  await saveInstagramSessionViaApi(request, projectId, collection, {
    step: 2,
    number: 1,
    readAt: `${FIRST_STARTED_AT}T12:00:00-03:00`,
    records: [],
  })
  await saveInstagramPostViaApi(request, projectId, id, {
    code: CREATOR_CODE,
    account: CREATOR_HANDLE,
    accountType: 'creator',
    language: 'pt',
    publishedAt: FIRST_STARTED_AT,
    topic: 'transcription',
    likes: 120,
    firstSentence: 'Como faço a ata em um minuto',
  })
}
