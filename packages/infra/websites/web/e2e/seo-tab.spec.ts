import { expect, test, type Locator } from '@playwright/test'
import { NEAR_TOP_TEN_QUERY_COUNT } from '../../../http/scripts/seed-demo-search-snapshot'
import { SEO_DEMO_COMPETITORS } from '../../../http/scripts/seed-demo-seo'
import {
  API_URL,
  approveCompetitorsViaApi,
  createProjectViaApi,
  saveCompetitorsViaApi,
  saveDocumentViaApi,
  savePostImageViaApi,
  savePostStatusViaApi,
  saveSearchSnapshotsViaApi,
  saveSeoRoundViaApi,
} from '@e2e/helpers/project-api'
import {
  buildHotNewsBody,
  buildPostCalendarBody,
  formatIsoDate,
  shiftIsoDate,
  type CalendarBodyPost,
} from '@e2e/helpers/seo-documents'
import { PROMPT_PANEL_TITLE } from '@e2e/helpers/research-panel'
import { SEO_MENU_LINK_NAME, SEO_TAB_LABELS, openSeoTab, seoTabBar } from '@e2e/helpers/seo-tabs'
import { returnToWindow } from '@e2e/helpers/window'
import {
  HOT_NEWS_DOCUMENT_TITLE,
  POST_CALENDAR_DOCUMENT_TITLE,
} from '../src/layout/utils/prompts/document-titles'
import { HOT_NEWS_WINDOW_DAYS } from '../src/layout/utils/prompts/hot-news-limits'
import { formatCalendarDate } from '../src/layout/utils/format-calendar-date'

const QUERIES_TABLE_NAME = 'Consultas quase no top 10 (posição 8 a 20)'
const HEADER_ROW_COUNT = 1
const TAB_HEADINGS = {
  calendario: 'Calendário (blog)',
  desempenho: 'Desempenho dos posts',
  planejamento: 'Planejamento de posts',
  'site-no-google': 'Site no Google',
  'palavras-chave': 'Palavras-chave',
  'pesquisa-inicial': 'Pesquisa inicial',
  'pesquisa-avancada': 'Pesquisa avançada',
}
const OLDER_NEWS_AGE_DAYS = 2

test.describe('aba SEO e navegação do projeto', () => {
  test('percorre o menu, as abas do início, as sete abas de SEO, notícias, calendário e a remissão do retrato', async ({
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
    await saveSearchSnapshotsViaApi(project.id)
    await saveSeoRoundViaApi(project.id)

    const menu = page.getByRole('navigation', { name: 'Projeto' })
    const projectTabs = page.getByRole('navigation', { name: 'Abas do projeto' })
    const projectUrl = `/projects/${project.id}`
    const main = page.getByRole('main')
    const planning = page.getByRole('region', { name: 'Planejamento de posts', exact: true })
    const calendarGrid = page.getByRole('region', { name: 'Calendário (blog)', exact: true })

    await page.goto(projectUrl)

    await test.step('menu: Início, SEO e depois os canais, sem título de grupo', async () => {
      await expect(menu.getByRole('link', { name: /Anúncios/ })).toBeVisible()
      const names = await menu.getByRole('link').allTextContents()
      const indexOf = (pattern: RegExp) => names.findIndex((name) => pattern.test(name))

      expect(indexOf(/^Início$/)).toBe(0)
      expect(indexOf(SEO_MENU_LINK_NAME)).toBe(1)
      expect(indexOf(/Site e preço/)).toBe(-1)
      expect(indexOf(/Anúncios/)).toBeGreaterThan(1)
      await expect(menu.getByRole('heading')).toHaveCount(0)
    })

    await test.step('início: abas Dados do projeto e Concorrentes', async () => {
      await menu.getByRole('link', { name: 'Início', exact: true }).click()
      await expect(page).toHaveURL(projectUrl)
      const dataTab = projectTabs.getByRole('link', { name: 'Dados do projeto' })
      const competitorsTab = projectTabs.getByRole('link', { name: /Concorrentes/ })
      await expect(dataTab).toHaveAttribute('aria-current', 'page')
      await expect(competitorsTab).not.toHaveAttribute('aria-current', 'page')

      await competitorsTab.click()
      await expect(page).toHaveURL(`${projectUrl}/competitors`)
      await expect(competitorsTab).toHaveAttribute('aria-current', 'page')

      await page.goto(`${projectUrl}/competitors`)
      await expect(competitorsTab).toHaveAttribute('aria-current', 'page')
    })

    await test.step('canal: Anúncios abre o canal pelo menu', async () => {
      await menu.getByRole('link', { name: /Anúncios/ }).click()
      await expect(page).toHaveURL(`${projectUrl}/channels/ads`)
      await expect(page.getByRole('heading', { name: 'Anúncios', level: 1 })).toBeVisible()
    })

    await test.step('SEO: sete abas na ordem, Calendário aberto e vazio, e cada aba com o seu bloco', async () => {
      await menu.getByRole('link', { name: SEO_MENU_LINK_NAME }).click()
      await expect(page).toHaveURL(`${projectUrl}/channels/seo`)
      await expect(seoTabBar(page).getByRole('link')).toHaveText(SEO_TAB_LABELS)
      await expect(seoTabBar(page).getByRole('link', { name: 'Calendário', exact: true })).toHaveAttribute('aria-current', 'page')
      await expect(main.getByRole('heading', { level: 2 })).toHaveText(TAB_HEADINGS.calendario)

      await expect(calendarGrid.getByText('Ainda não há calendário.')).toBeVisible()
      await expect(planning).toHaveCount(0)
      await calendarGrid.getByRole('link', { name: 'Gerar o calendário em Planejamento' }).click()
      await expect(page).toHaveURL(`${projectUrl}/channels/seo/planejamento`)
      await expect(main.getByRole('heading', { level: 2 })).toHaveText(TAB_HEADINGS.planejamento)
      await expect(planning.getByText('Nenhum calendário de posts gravado ainda')).toBeVisible()
      await expect(planning.locator('ol > li').first()).toBeVisible()
      await expect(planning.getByRole('button', { name: 'Copiar prompt do calendário' })).toBeVisible()
      await expect(calendarGrid).toHaveCount(0)

      await openSeoTab(page, 'Site no Google')
      await expect(page).toHaveURL(`${projectUrl}/channels/seo/site-no-google`)
      await expect(main.getByRole('heading', { level: 2 })).toHaveText(TAB_HEADINGS['site-no-google'])
      await expect(page.getByRole('region', { name: 'Site no Google', exact: true })).toContainText('1.240')

      await openSeoTab(page, 'Palavras-chave')
      await expect(main.getByRole('heading', { level: 2 })).toHaveText(TAB_HEADINGS['palavras-chave'])
      await expect(
        page
          .getByRole('region', { name: 'Palavras-chave', exact: true })
          .getByRole('table', { name: QUERIES_TABLE_NAME })
          .getByRole('row'),
      ).toHaveCount(NEAR_TOP_TEN_QUERY_COUNT + HEADER_ROW_COUNT)

      await openSeoTab(page, 'Pesquisa inicial')
      await expect(main.getByRole('heading', { level: 2 })).toHaveText(TAB_HEADINGS['pesquisa-inicial'])
      await expect(page.getByRole('region', { name: 'Pesquisa inicial', exact: true })).toBeVisible()
      await expect(page.getByRole('button', { name: 'Visão geral' })).toHaveCount(0)

      await openSeoTab(page, 'Pesquisa avançada')
      await expect(main.getByRole('heading', { level: 2 })).toHaveText([TAB_HEADINGS['pesquisa-avancada'], PROMPT_PANEL_TITLE, 'Rodada da pesquisa'])
      await expect(
        page
          .getByRole('region', { name: 'Pesquisa avançada', exact: true })
          .getByRole('button', { name: 'Visão geral' }),
      ).toHaveAttribute('aria-pressed', 'true')
    })

    await test.step('atualizar análise: abre o cartão de novo retrato', async () => {
      await openSeoTab(page, 'Desempenho dos posts')
      const performance = page.getByRole('region', { name: 'Desempenho dos posts', exact: true })
      const refresh = performance.getByRole('button', { name: 'Atualizar análise de páginas' })
      await refresh.click()
      await expect(refresh).toHaveAttribute('aria-expanded', 'true')
      await expect(performance.getByText('Gravar um novo retrato')).toBeVisible()
    })

    const today = formatIsoDate(new Date())
    const newestNews = {
      publishedAt: today,
      title: 'Oficinas passam a vender por assinatura',
      source: 'Portal da Oficina',
      url: 'https://noticias.example/assinatura-oficinas',
      summary: 'Resumo da notícia mais nova',
      whyItMatters: 'Muda o preço que o cliente espera',
      hook: 'Como cobrar assinatura na oficina',
      isVerified: true,
    }
    const olderNews = {
      publishedAt: shiftIsoDate(today, -OLDER_NEWS_AGE_DAYS),
      title: 'Fabricante anuncia nova linha de ferramentas',
      source: 'Revista do Reparo',
      url: 'https://noticias.example/nova-linha-ferramentas',
      summary: 'Resumo da notícia mais antiga',
      whyItMatters: 'Abre espaço para comparativos',
      hook: 'Comparativo da nova linha',
      isVerified: false,
    }
    const calendarPosts: CalendarBodyPost[] = [
      {
        date: today,
        title: 'Como cobrar assinatura em oficina pequena',
        mainQuery: 'cobrar assinatura oficina',
        intent: 'informacional',
        type: 'guia',
        reason: 'Consulta perto do top 10',
        newsUrl: newestNews.url,
        isGenerated: true,
      },
      {
        date: today,
        title: 'Guia de preços de serviço da oficina',
        mainQuery: 'preço serviço oficina',
        intent: 'comercial',
        type: 'página de serviço',
        reason: 'Página sem tráfego',
        newsUrl: null,
        isGenerated: false,
      },
    ]
    const [blogPost, sitePost] = calendarPosts

    await test.step('notícias: prompt, gravação pela API e lista na ordem', async () => {
      await openSeoTab(page, 'Planejamento')
      const newsArticle = planning.getByRole('article', { name: HOT_NEWS_DOCUMENT_TITLE })
      await newsArticle.getByRole('button', { name: 'Pesquisar notícias quentes' }).click()
      await newsArticle.getByRole('button', { name: 'Copiar prompt', exact: true }).click()
      expect(await page.evaluate(() => navigator.clipboard.readText())).toContain(`/projects/${project.id}`)

      await saveDocumentViaApi(request, project.id, {
        title: HOT_NEWS_DOCUMENT_TITLE,
        description: 'Notícias do nicho gravadas pelo e2e',
        body: buildHotNewsBody({ researchedAt: today, items: [olderNews, newestNews] }),
      })
      await page.reload()
      await returnToWindow(page)

      await expect(newsArticle).toContainText(formatCalendarDate(today))
      await expect(newsArticle).toContainText(formatCalendarDate(shiftIsoDate(today, -HOT_NEWS_WINDOW_DAYS)))
      const items = newsArticle.getByRole('listitem')
      await expect(items).toHaveCount(2)
      const newestLink = items.nth(0).getByRole('link', { name: newestNews.title })
      const olderLink = items.nth(1).getByRole('link', { name: olderNews.title })
      await expect(newestLink).toHaveAttribute('href', newestNews.url)
      await expect(olderLink).toHaveAttribute('href', olderNews.url)
      await expect(newsArticle.getByText('não verificada', { exact: true })).toHaveCount(1)
      await expect(items.nth(1).getByText('não verificada', { exact: true })).toBeVisible()
    })

    await test.step('calendário: prompt e gravação pela API', async () => {
      await planning.getByRole('button', { name: 'Copiar prompt do calendário' }).click()
      expect(await page.evaluate(() => navigator.clipboard.readText())).toContain(`/projects/${project.id}/documents`)

      await saveDocumentViaApi(request, project.id, {
        title: POST_CALENDAR_DOCUMENT_TITLE,
        description: 'Documento do calendário gravado pelo e2e',
        body: buildPostCalendarBody({ generatedAt: today, posts: calendarPosts }),
      })
    })

    await test.step('pauta e grade: títulos, selo gerado/não gerado e selo de notícia só no primeiro post', async () => {
      await page.reload()
      await returnToWindow(page)

      await expect(planning).toContainText(`Gerado em ${formatCalendarDate(today)}`)
      await expect(planning).toContainText('Retrato do Search Console')
      const plan = planning.getByRole('table', { name: 'Pauta do mês' })
      const blogRow = plan.getByRole('row').filter({ hasText: blogPost.title })
      const siteRow = plan.getByRole('row').filter({ hasText: sitePost.title })
      await expect(planning).toContainText('1 de 2 gerados')
      await expect(blogRow.getByText('gerado', { exact: true })).toBeVisible()
      await expect(siteRow.getByText('não gerado', { exact: true })).toBeVisible()
      await expect(plan.getByText('Onde')).toHaveCount(0)
      await expect(blogRow.getByRole('link', { name: 'notícia' })).toHaveAttribute('href', newestNews.url)
      await expect(siteRow.getByRole('link', { name: 'notícia' })).toHaveCount(0)

      await openSeoTab(page, 'Calendário')
      const blogCell = calendarGrid.locator(`div:has(> button[title^="${blogPost.title}"])`)
      const siteCell = calendarGrid.locator(`div:has(> button[title^="${sitePost.title}"])`)
      await expect(blogCell).toContainText(blogPost.title)
      await expect(siteCell).toContainText(sitePost.title)
      await expect(blogCell.getByText('gerado', { exact: true })).toBeVisible()
      await expect(siteCell.getByText('não gerado', { exact: true })).toBeVisible()
      await expect(blogCell.getByRole('link', { name: 'notícia' })).toHaveAttribute('href', newestNews.url)
      await expect(siteCell.getByRole('link', { name: 'notícia' })).toHaveCount(0)
    })

    await test.step('post: o card Gerar um post do calendário copia o prompt com o projeto e a rota de status', async () => {
      await openSeoTab(page, 'Planejamento')
      await expect(planning.getByRole('heading', { name: 'Gerar um post do calendário', level: 3 })).toBeVisible()
      await planning.getByRole('button', { name: 'Copiar prompt do post' }).click()
      const postPrompt = await page.evaluate(() => navigator.clipboard.readText())
      expect(postPrompt).toContain(project.id)
      expect(postPrompt).toContain('/calendar/post-status')
      expect(postPrompt).toContain('jq -n --rawfile content')
      expect(postPrompt).toContain('generated:true,content:$content')
      expect(postPrompt).toContain('## Imagens do post')
      expect(postPrompt).toContain('### Imagem 1: capa')
      expect(postPrompt).toContain('- Texto alternativo:')
      expect(postPrompt).not.toContain('{{')
    })

    await test.step('substituição: regravar o título troca o calendário inteiro', async () => {
      const replacingPost: CalendarBodyPost = { ...sitePost, title: 'Guia novo de garantia da oficina' }
      await saveDocumentViaApi(request, project.id, {
        title: POST_CALENDAR_DOCUMENT_TITLE,
        description: 'Documento do calendário regravado pelo e2e',
        body: buildPostCalendarBody({ generatedAt: today, posts: [replacingPost] }),
      })
      await page.reload()
      await returnToWindow(page)

      await openSeoTab(page, 'Calendário')
      await expect(calendarGrid.locator(`button[title^="${replacingPost.title}"]`)).toBeVisible()
      await expect(page.getByText(blogPost.title)).toHaveCount(0)
      await expect(page.getByText(sitePost.title)).toHaveCount(0)

      await openSeoTab(page, 'Planejamento')
      await expect(planning.getByText(replacingPost.title)).toBeVisible()
      await expect(page.getByText(blogPost.title)).toHaveCount(0)
      await expect(page.getByText(sitePost.title)).toHaveCount(0)
    })

    await test.step('retrato: a rota antiga leva à aba Site no Google', async () => {
      await page.goto(`${projectUrl}/search-performance`)
      await expect(page).toHaveURL(/\/channels\/seo\/site-no-google$/)
      await expect(page.getByRole('region', { name: 'Site no Google', exact: true })).toBeVisible()
    })

    await test.step('documentos: os dois documentos aparecem em Dados do projeto', async () => {
      await menu.getByRole('link', { name: 'Início', exact: true }).click()
      await expect(projectTabs.getByRole('link', { name: 'Dados do projeto' })).toHaveAttribute('aria-current', 'page')
      await expectDocumentListed(page.getByRole('button', { name: new RegExp(HOT_NEWS_DOCUMENT_TITLE) }))
      await expectDocumentListed(page.getByRole('button', { name: new RegExp(POST_CALENDAR_DOCUMENT_TITLE) }))
    })
  })

  test('modal do post: texto sem o YAML, descrição para o Google, lista de gerados e os estados sem texto e não gerado', async ({
    page,
    request,
  }) => {
    const project = await createProjectViaApi(request)
    const today = formatIsoDate(new Date())
    const withText: CalendarBodyPost = {
      date: today,
      title: 'Como cobrar assinatura em oficina pequena',
      mainQuery: 'cobrar assinatura oficina',
      intent: 'informacional',
      type: 'guia',
      reason: 'Consulta perto do top 10',
      newsUrl: null,
      isGenerated: true,
    }
    const withoutText: CalendarBodyPost = {
      ...withText,
      title: 'Checklist de revisão para a oficina',
      mainQuery: 'checklist revisão oficina',
      type: 'checklist',
    }
    const notGenerated: CalendarBodyPost = {
      ...withText,
      title: 'Guia de preços de serviço da oficina',
      mainQuery: 'preço serviço oficina',
      isGenerated: false,
    }
    await saveDocumentViaApi(request, project.id, {
      title: POST_CALENDAR_DOCUMENT_TITLE,
      description: 'Documento do calendário gravado pelo e2e',
      body: buildPostCalendarBody({ generatedAt: today, posts: [withText, withoutText, notGenerated] }),
    })
    await savePostStatusViaApi(request, project.id, {
      date: withText.date,
      title: withText.title,
      generated: true,
      content: POST_TEXT,
    })

    const projectUrl = `/projects/${project.id}`
    const calendarGrid = page.getByRole('region', { name: 'Calendário (blog)', exact: true })
    const planning = page.getByRole('region', { name: 'Planejamento de posts', exact: true })
    const generatedList = page.getByRole('article', { name: 'Posts gerados' })
    const dialogOf = (post: CalendarBodyPost) => page.getByRole('dialog', { name: `Post: ${post.title}` })
    const googleDescription = (dialog: Locator) => dialog.getByRole('region', { name: 'Descrição para o Google' })

    await page.goto(`${projectUrl}/channels/seo`)
    await returnToWindow(page)

    await test.step('grade: clicar no post gerado com texto abre o modal sem o YAML e com a descrição para o Google', async () => {
      await calendarGrid.locator(`button[title^="${withText.title}"]`).click()
      const dialog = dialogOf(withText)
      await expect(dialog).toBeVisible()
      await expect(dialog.getByRole('heading', { name: withText.title, level: 3 })).toBeVisible()
      await expect(dialog.getByText('gerado', { exact: true })).toBeVisible()
      await expect(dialog.getByRole('heading', { name: 'Comece pelo cliente recorrente' })).toBeVisible()
      await expect(dialog).toContainText('Texto do post gravado pelo e2e.')
      await expect(dialog).not.toContainText('meta_description')
      await expect(dialog).not.toContainText('title: "')
      await expect(googleDescription(dialog)).toContainText(POST_TEXT_META_DESCRIPTION)
    })

    await test.step('Esc fecha o modal', async () => {
      await page.keyboard.press('Escape')
      await expect(dialogOf(withText)).toHaveCount(0)
    })

    await test.step('lista Posts gerados: fica abaixo da grade e mostra só os gerados, com e sem texto', async () => {
      await expect(generatedList).toBeVisible()
      const gridBox = await calendarGrid.getByRole('article').first().boundingBox()
      const listBox = await generatedList.boundingBox()
      expect(gridBox).not.toBeNull()
      expect(listBox).not.toBeNull()
      expect(listBox!.y).toBeGreaterThanOrEqual(gridBox!.y + gridBox!.height)

      await expect(generatedList.getByRole('button')).toHaveCount(2)
      await expect(generatedList.getByRole('button', { name: new RegExp(`${withText.title}.*com texto`) })).toBeVisible()
      await expect(generatedList.getByRole('button', { name: new RegExp(`${withoutText.title}.*sem texto`) })).toBeVisible()
      await expect(generatedList.getByText(notGenerated.title)).toHaveCount(0)
    })

    await test.step('lista: abrir o post com texto mostra o mesmo texto e a mesma descrição; o botão Fechar fecha', async () => {
      await generatedList.getByRole('button', { name: new RegExp(withText.title) }).click()
      const dialog = dialogOf(withText)
      await expect(dialog).toContainText('Texto do post gravado pelo e2e.')
      await expect(dialog).not.toContainText('meta_description')
      await expect(googleDescription(dialog)).toContainText(POST_TEXT_META_DESCRIPTION)

      await dialog.getByRole('button', { name: 'Fechar' }).click()
      await expect(dialog).toHaveCount(0)
    })

    await test.step('gerado sem texto: o modal mostra a mensagem do estado (b)', async () => {
      await generatedList.getByRole('button', { name: new RegExp(withoutText.title) }).click()
      const dialog = dialogOf(withoutText)
      await expect(dialog.getByText(TEXT_NOT_SENT_MESSAGE)).toBeVisible()
      await expect(googleDescription(dialog)).toHaveCount(0)
      await page.keyboard.press('Escape')
      await expect(dialog).toHaveCount(0)
    })

    await test.step('não gerado: clicar na grade mostra o estado (a)', async () => {
      await calendarGrid.locator(`button[title^="${notGenerated.title}"]`).click()
      const dialog = dialogOf(notGenerated)
      await expect(dialog.getByText(NOT_GENERATED_MESSAGE)).toBeVisible()
      await expect(dialog.getByText('não gerado', { exact: true })).toBeVisible()
      await page.keyboard.press('Escape')
      await expect(dialog).toHaveCount(0)
    })

    await test.step('Planejamento: clicar na linha da pauta abre o modal', async () => {
      await openSeoTab(page, 'Planejamento')
      const plan = planning.getByRole('table', { name: 'Pauta do mês' })

      await plan.getByRole('row').filter({ hasText: withText.title }).getByRole('button', { name: withText.title }).click()
      const dialog = dialogOf(withText)
      await expect(dialog).toContainText('Texto do post gravado pelo e2e.')
      await page.keyboard.press('Escape')
      await expect(dialog).toHaveCount(0)

      await plan.getByRole('row').filter({ hasText: notGenerated.title }).getByRole('cell').nth(3).click()
      await expect(dialogOf(notGenerated).getByText(NOT_GENERATED_MESSAGE)).toBeVisible()
    })
  })

  test('imagens do post: painel com um cartão por imagem e Copiar prompt, post sem a seção sem painel e o contador na lista', async ({
    page,
    request,
  }) => {
    const project = await createProjectViaApi(request)
    const today = formatIsoDate(new Date())
    const withImages: CalendarBodyPost = {
      date: today,
      title: 'Como cobrar assinatura em oficina pequena',
      mainQuery: 'cobrar assinatura oficina',
      intent: 'informacional',
      type: 'guia',
      reason: 'Consulta perto do top 10',
      newsUrl: null,
      isGenerated: true,
    }
    const withoutImages: CalendarBodyPost = {
      ...withImages,
      title: 'Checklist de revisão para a oficina',
      mainQuery: 'checklist revisão oficina',
      type: 'checklist',
    }
    await saveDocumentViaApi(request, project.id, {
      title: POST_CALENDAR_DOCUMENT_TITLE,
      description: 'Documento do calendário gravado pelo e2e',
      body: buildPostCalendarBody({ generatedAt: today, posts: [withImages, withoutImages] }),
    })
    await savePostStatusViaApi(request, project.id, {
      date: withImages.date,
      title: withImages.title,
      generated: true,
      content: POST_TEXT_WITH_IMAGES,
    })
    await savePostStatusViaApi(request, project.id, {
      date: withoutImages.date,
      title: withoutImages.title,
      generated: true,
      content: POST_TEXT,
    })

    const generatedList = page.getByRole('article', { name: 'Posts gerados' })
    const dialogOf = (post: CalendarBodyPost) => page.getByRole('dialog', { name: `Post: ${post.title}` })

    await page.goto(`/projects/${project.id}/channels/seo`)
    await returnToWindow(page)

    await test.step('lista Posts gerados: "3 imagens" só no post com a seção', async () => {
      const withImagesButton = generatedList.getByRole('button', { name: new RegExp(withImages.title) })
      const withoutImagesButton = generatedList.getByRole('button', { name: new RegExp(withoutImages.title) })
      await expect(withImagesButton).toContainText('com texto')
      await expect(withImagesButton).toContainText(`${POST_IMAGES.length} imagens`)
      await expect(withoutImagesButton).toContainText('com texto')
      await expect(withoutImagesButton).not.toContainText(/\d+ imagens?/)
    })

    await test.step('modal: o painel Imagens do post traz um cartão por imagem, e o texto antes dele segue como Markdown', async () => {
      await generatedList.getByRole('button', { name: new RegExp(withImages.title) }).click()
      const dialog = dialogOf(withImages)
      await expect(dialog.getByRole('heading', { name: 'Comece pelo cliente recorrente' })).toBeVisible()
      await expect(dialog).toContainText('Texto do post gravado pelo e2e.')

      const panel = dialog.getByRole('region', { name: 'Imagens do post' })
      await expect(panel).toBeVisible()
      await expect(panel.getByRole('article')).toHaveCount(POST_IMAGES.length)
      for (const image of POST_IMAGES) {
        const card = panel.getByRole('article', { name: image.name })
        await expect(card).toContainText(image.placement)
        await expect(card).toContainText(image.altText)
        await expect(card.locator('pre')).toHaveText(image.prompt)
        await expect(card.getByRole('button', { name: 'Copiar prompt', exact: true })).toBeVisible()
      }
      await expect(dialog.getByRole('heading', { name: 'Imagens do post', level: 2 })).toHaveCount(0)
    })

    await test.step('Copiar prompt: copia só o prompt do cartão e mostra Copiado só nele', async () => {
      const dialog = dialogOf(withImages)
      const panel = dialog.getByRole('region', { name: 'Imagens do post' })
      const [cover, body] = POST_IMAGES.map((image) => panel.getByRole('article', { name: image.name }))

      await body.getByRole('button', { name: 'Copiar prompt', exact: true }).click()
      expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(POST_IMAGES[1].prompt)
      await expect(body.getByText('Copiado')).toBeVisible()
      await expect(cover.getByText('Copiado')).toHaveCount(0)

      await cover.getByRole('button', { name: 'Copiar prompt', exact: true }).click()
      expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(POST_IMAGES[0].prompt)
      await expect(cover.getByText('Copiado')).toBeVisible()

      await page.keyboard.press('Escape')
      await expect(dialog).toHaveCount(0)
    })

    await test.step('post sem a seção: o modal não mostra o painel Imagens do post', async () => {
      await generatedList.getByRole('button', { name: new RegExp(withoutImages.title) }).click()
      const dialog = dialogOf(withoutImages)
      await expect(dialog).toContainText('Texto do post gravado pelo e2e.')
      await expect(dialog.getByRole('region', { name: 'Imagens do post' })).toHaveCount(0)
      await expect(dialog.getByText('Imagens do post')).toHaveCount(0)
      await expect(dialog.getByRole('button', { name: 'Copiar prompt', exact: true })).toHaveCount(0)
    })
  })

  test('imagens do post por tipo: gerada com Copiar prompt gerador, captura com Copiar prompt Claude Code, e post sem Tipo segue como gerada', async ({
    page,
    request,
  }) => {
    const project = await createProjectViaApi(request)
    const today = formatIsoDate(new Date())
    const typed: CalendarBodyPost = {
      date: today,
      title: 'Como acompanhar o relatório de reuniões do Cally',
      mainQuery: 'relatório de reuniões',
      intent: 'informacional',
      type: 'guia',
      reason: 'Consulta perto do top 10',
      newsUrl: null,
      isGenerated: true,
    }
    const untyped: CalendarBodyPost = {
      ...typed,
      title: 'Checklist para organizar reuniões semanais',
      mainQuery: 'organizar reuniões semanais',
      type: 'checklist',
    }
    await saveDocumentViaApi(request, project.id, {
      title: POST_CALENDAR_DOCUMENT_TITLE,
      description: 'Documento do calendário gravado pelo e2e',
      body: buildPostCalendarBody({ generatedAt: today, posts: [typed, untyped] }),
    })
    await savePostStatusViaApi(request, project.id, {
      date: typed.date,
      title: typed.title,
      generated: true,
      content: POST_TEXT_WITH_TYPED_IMAGES,
    })
    await savePostStatusViaApi(request, project.id, {
      date: untyped.date,
      title: untyped.title,
      generated: true,
      content: POST_TEXT_WITH_IMAGES,
    })

    const generatedList = page.getByRole('article', { name: 'Posts gerados' })
    const dialogOf = (post: CalendarBodyPost) => page.getByRole('dialog', { name: `Post: ${post.title}` })
    const readClipboard = () => page.evaluate(() => navigator.clipboard.readText())

    await page.goto(`/projects/${project.id}/channels/seo`)
    await returnToWindow(page)

    await test.step('cartão gerada: Copiar prompt (cru) e Copiar prompt gerador (com o texto alternativo)', async () => {
      await generatedList.getByRole('button', { name: new RegExp(typed.title) }).click()
      const dialog = dialogOf(typed)
      const panel = dialog.getByRole('region', { name: 'Imagens do post' })
      await expect(panel.getByRole('article')).toHaveCount(2)
      await expect(generatedList.getByRole('button', { name: new RegExp(typed.title) })).toContainText('2 imagens')

      const generated = panel.getByRole('article', { name: TYPED_GENERATED_IMAGE.name })
      await expect(generated.getByText('Captura de tela')).toHaveCount(0)
      await expect(generated.getByRole('button', { name: 'Copiar prompt Claude Code' })).toHaveCount(0)

      await generated.getByRole('button', { name: 'Copiar prompt', exact: true }).click()
      expect(await readClipboard()).toBe(TYPED_GENERATED_IMAGE.prompt)
      await expect(generated.getByText('Copiado').first()).toBeVisible()

      await generated.getByRole('button', { name: 'Copiar prompt gerador' }).click()
      const generatorText = await readClipboard()
      expect(generatorText).toContain(TYPED_GENERATED_IMAGE.prompt)
      expect(generatorText).toContain(TYPED_GENERATED_IMAGE.altText)
      expect(generatorText).toContain('16:9')
      expect(generatorText).toContain('.png')
      await expect(generated.getByText('Copiado').first()).toBeVisible()
    })

    await test.step('cartão captura: etiqueta Captura de tela e só Copiar prompt Claude Code (com Tela e prints-do-post/)', async () => {
      const dialog = dialogOf(typed)
      const panel = dialog.getByRole('region', { name: 'Imagens do post' })
      const screenshot = panel.getByRole('article', { name: TYPED_SCREENSHOT_IMAGE.name })

      await expect(screenshot.getByText('Captura de tela')).toBeVisible()
      await expect(screenshot).toContainText(TYPED_SCREENSHOT_IMAGE.screen)
      await expect(screenshot).toContainText(TYPED_SCREENSHOT_IMAGE.highlight)
      await expect(screenshot.locator('pre')).toHaveCount(0)
      await expect(screenshot.getByRole('button', { name: 'Copiar prompt', exact: true })).toHaveCount(0)
      await expect(screenshot.getByRole('button', { name: 'Copiar prompt gerador' })).toHaveCount(0)

      await screenshot.getByRole('button', { name: 'Copiar prompt Claude Code' }).click()
      const claudeCodeText = await readClipboard()
      expect(claudeCodeText).toContain(TYPED_SCREENSHOT_IMAGE.screen)
      expect(claudeCodeText).toContain(TYPED_SCREENSHOT_IMAGE.highlight)
      expect(claudeCodeText).toContain('prints-do-post/relatorio-de-reunioes.png')
      expect(claudeCodeText).toContain(TYPED_SCREENSHOT_IMAGE.altText)
      await expect(screenshot.getByText('Copiado')).toBeVisible()

      await page.keyboard.press('Escape')
      await expect(dialog).toHaveCount(0)
    })

    await test.step('post sem Tipo: cartões seguem como gerada, sem etiqueta nem Copiar prompt Claude Code', async () => {
      await generatedList.getByRole('button', { name: new RegExp(untyped.title) }).click()
      const panel = dialogOf(untyped).getByRole('region', { name: 'Imagens do post' })
      await expect(panel.getByRole('article')).toHaveCount(POST_IMAGES.length)
      await expect(panel.getByText('Captura de tela')).toHaveCount(0)
      await expect(panel.getByRole('button', { name: 'Copiar prompt Claude Code' })).toHaveCount(0)
      await expect(panel.getByRole('button', { name: 'Copiar prompt', exact: true })).toHaveCount(POST_IMAGES.length)
      await expect(panel.getByRole('button', { name: 'Copiar prompt gerador' })).toHaveCount(POST_IMAGES.length)
    })
  })

  test('imagem do post: sobe um PNG pela API, o cartão mostra a imagem com o texto alternativo e os prompts trazem o curl de envio e a conferência', async ({
    page,
    request,
  }) => {
    const project = await createProjectViaApi(request)
    const today = formatIsoDate(new Date())
    const post: CalendarBodyPost = {
      date: today,
      title: 'Como acompanhar o relatório de reuniões: guia & dicas do Cally',
      mainQuery: 'relatório de reuniões',
      intent: 'informacional',
      type: 'guia',
      reason: 'Consulta perto do top 10',
      newsUrl: null,
      isGenerated: true,
    }
    await saveDocumentViaApi(request, project.id, {
      title: POST_CALENDAR_DOCUMENT_TITLE,
      description: 'Documento do calendário gravado pelo e2e',
      body: buildPostCalendarBody({ generatedAt: today, posts: [post] }),
    })
    await savePostStatusViaApi(request, project.id, {
      date: post.date,
      title: post.title,
      generated: true,
      content: POST_TEXT_WITH_TYPED_IMAGES,
    })
    const uploaded = await savePostImageViaApi(request, project.id, {
      date: post.date,
      title: post.title,
      slot: GENERATED_SLOT,
      mimeType: 'image/png',
      bytes: TINY_PNG,
    })
    expect(uploaded).toEqual({ slot: GENERATED_SLOT, mime: 'image/png', size: TINY_PNG.length })

    const readClipboard = () => page.evaluate(() => navigator.clipboard.readText())
    const openPanel = async () => {
      await page.getByRole('article', { name: 'Posts gerados' }).getByRole('button', { name: new RegExp(post.title.slice(0, 20)) }).click()
      return page.getByRole('dialog', { name: `Post: ${post.title}` }).getByRole('region', { name: 'Imagens do post' })
    }
    const expectImageLoaded = async (card: Locator, altText: string) => {
      const image = card.getByRole('img', { name: altText })
      await expect(image).toHaveCount(1)
      await expect.poll(() => image.evaluate((element: HTMLImageElement) => element.naturalWidth)).toBeGreaterThan(0)
    }
    const target = `post-images?date=${post.date}&title=${encodeURIComponent(post.title)}&slot=`

    await page.goto(`/projects/${project.id}/channels/seo`)
    await returnToWindow(page)
    const panel = await openPanel()
    const generated = panel.getByRole('article', { name: TYPED_GENERATED_IMAGE.name })
    const screenshot = panel.getByRole('article', { name: TYPED_SCREENSHOT_IMAGE.name })

    await test.step('cartão gerada mostra a imagem gravada, o cartão captura segue sem imagem', async () => {
      await expect(panel.getByRole('article')).toHaveCount(2)
      await expectImageLoaded(generated, TYPED_GENERATED_IMAGE.altText)
      await expect(generated.locator('img')).toHaveAttribute('src', `${API_URL}/projects/${project.id}/calendar/${target}${GENERATED_SLOT}`)
      await expect(screenshot.locator('img')).toHaveCount(0)
    })

    await test.step('Copiar prompt gerador traz o curl de envio e a conferência por GET do slot 1', async () => {
      await generated.getByRole('button', { name: 'Copiar prompt gerador' }).click()
      const generatorText = await readClipboard()
      expect(generatorText).toContain(`${API_URL}/projects/${project.id}/calendar/post-images`)
      expect(generatorText).toContain(`${target}${GENERATED_SLOT}`)
      expect(generatorText).toContain('--data-binary')
      expect(generatorText).toContain('-X POST')
      expect(generatorText).toContain('Content-Type: image/png')
      expect(generatorText).toContain("%{http_code} %{content_type}")
    })

    await test.step('Copiar prompt Claude Code traz o curl de envio e a conferência por GET do slot 2', async () => {
      await screenshot.getByRole('button', { name: 'Copiar prompt Claude Code' }).click()
      const claudeCodeText = await readClipboard()
      expect(claudeCodeText).toContain(`${API_URL}/projects/${project.id}/calendar/post-images`)
      expect(claudeCodeText).toContain(`${target}${SCREENSHOT_SLOT}`)
      expect(claudeCodeText).toContain('--data-binary')
      expect(claudeCodeText).toContain('prints-do-post/relatorio-de-reunioes.png')
      expect(claudeCodeText).toContain('%{http_code} %{content_type}')
    })

    await test.step('depois de subir o slot 2, reabrir o post mostra a imagem nos dois cartões', async () => {
      await savePostImageViaApi(request, project.id, {
        date: post.date,
        title: post.title,
        slot: SCREENSHOT_SLOT,
        mimeType: 'image/png',
        bytes: TINY_PNG,
      })
      await page.keyboard.press('Escape')
      await page.reload()
      await returnToWindow(page)
      const reopened = await openPanel()
      await expectImageLoaded(reopened.getByRole('article', { name: TYPED_GENERATED_IMAGE.name }), TYPED_GENERATED_IMAGE.altText)
      await expectImageLoaded(reopened.getByRole('article', { name: TYPED_SCREENSHOT_IMAGE.name }), TYPED_SCREENSHOT_IMAGE.altText)
    })
  })
})

const GENERATED_SLOT = 1
const SCREENSHOT_SLOT = 2
const TINY_PNG = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==',
  'base64',
)

const POST_TEXT_META_DESCRIPTION = 'Aprenda a cobrar assinatura na oficina sem perder o cliente antigo.'
const POST_TEXT = [
  '---',
  'title: "Como cobrar assinatura em oficina pequena"',
  `meta_description: "${POST_TEXT_META_DESCRIPTION}"`,
  '---',
  '',
  '## Comece pelo cliente recorrente',
  '',
  'Texto do post gravado pelo e2e.',
].join('\n')
const POST_IMAGES = [
  {
    name: 'Imagem 1: capa',
    placement: 'capa do post',
    altText: 'Dono de oficina conferindo o plano de assinatura no balcão',
    prompt:
      'Flat illustration of a small auto repair shop owner reviewing a subscription plan at the counter, soft teal palette, no text, 16:9',
  },
  {
    name: 'Imagem 2: cliente recorrente',
    placement: 'depois do título Comece pelo cliente recorrente',
    altText: 'Cliente recebendo as chaves do carro depois da revisão',
    prompt:
      'Flat illustration of a customer receiving car keys after a service, same soft teal palette and style as the cover, no text, 16:9',
  },
  {
    name: 'Imagem 3: cobrança mensal',
    placement: 'depois do último parágrafo',
    altText: 'Calendário com a cobrança mensal marcada',
    prompt:
      'Flat illustration of a monthly calendar with a recurring payment marked, same soft teal palette and style as the cover, no text, 16:9',
  },
]
const POST_TEXT_WITH_IMAGES = [
  POST_TEXT,
  '',
  '## Imagens do post',
  '',
  ...POST_IMAGES.flatMap((image) => [
    `### ${image.name}`,
    `- Onde entra: ${image.placement}`,
    `- Texto alternativo: ${image.altText}`,
    `- Prompt: ${image.prompt}`,
    '',
  ]),
].join('\n')
const TYPED_GENERATED_IMAGE = {
  name: 'Imagem 1: capa',
  placement: 'capa do post',
  altText: 'Equipe revisando o resumo de uma reunião na tela do notebook',
  prompt:
    'Flat illustration of a team reviewing a meeting summary on a laptop, soft teal palette, no text, 16:9',
}
const TYPED_SCREENSHOT_IMAGE = {
  name: 'Imagem 2: relatório de reuniões',
  placement: 'depois do título Comece pelo cliente recorrente',
  altText: 'Tela do relatório de reuniões com a lista de reuniões da semana',
  screen: 'Aba Relatórios do Cally, rota /relatorios, com a lista de reuniões da semana',
  highlight: 'Lista com 3 reuniões de teste visíveis; sem e-mail ou nome de cliente real',
}
const POST_TEXT_WITH_TYPED_IMAGES = [
  POST_TEXT,
  '',
  '## Imagens do post',
  '',
  `### ${TYPED_GENERATED_IMAGE.name}`,
  '- Tipo: gerada',
  `- Onde entra: ${TYPED_GENERATED_IMAGE.placement}`,
  `- Texto alternativo: ${TYPED_GENERATED_IMAGE.altText}`,
  `- Prompt: ${TYPED_GENERATED_IMAGE.prompt}`,
  '',
  `### ${TYPED_SCREENSHOT_IMAGE.name}`,
  '- Tipo: captura',
  `- Onde entra: ${TYPED_SCREENSHOT_IMAGE.placement}`,
  `- Texto alternativo: ${TYPED_SCREENSHOT_IMAGE.altText}`,
  `- Tela: ${TYPED_SCREENSHOT_IMAGE.screen}`,
  `- Mostrar: ${TYPED_SCREENSHOT_IMAGE.highlight}`,
  '',
].join('\n')
const TEXT_NOT_SENT_MESSAGE = 'Este post está marcado como gerado, mas o texto não foi enviado ao app.'
const NOT_GENERATED_MESSAGE = 'Este post ainda não foi gerado.'

async function expectDocumentListed(documentButton: Locator) {
  await expect(documentButton).toHaveCount(1)
  await expect(documentButton).toBeVisible()
}
