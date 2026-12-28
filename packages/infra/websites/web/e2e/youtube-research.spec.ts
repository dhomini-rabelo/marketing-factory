import { expect, test, type Locator, type Page } from '@playwright/test'
import {
  API_URL,
  approveCompetitorsViaApi,
  createProjectViaApi,
  saveChannelViaApi,
  saveCompetitorsViaApi,
} from '@e2e/helpers/project-api'
import {
  expectPromptCopied,
  expectResearchLocked,
  expectStepsStacked,
  findResearchPanel,
  findStep,
  expectPanelAboveBar,
  measureInPlace,
  PROMPT_PANEL_TITLE,
} from '@e2e/helpers/research-panel'
import { uniqueName } from '@e2e/helpers/unique-name'
import {
  BAKERY_COMPETITOR_NAMES,
  BAKERY_YOUTUBE_RESEARCH,
  COLLECTED_VIDEO_COUNT,
  COLLECTED_VIDEO_URL,
  COMMENTS_TITLE,
  COMPETITOR_WITH_VIDEOS,
  COMPETITOR_WITHOUT_VIDEOS,
  EVERYDAY_VIDEOS,
  LAST_VIDEO_TITLE,
  saveYoutubeCollectionViaApi,
  saveYoutubeMaterialViaApi,
  saveYoutubeResearchViaApi,
  SEARCH_TERM,
  TRANSCRIPT_TITLE,
  UNBROKEN_VIDEO_TITLE,
  UNCOLLECTED_COMPETITOR,
  YOUTUBE_RESEARCH,
} from '@e2e/helpers/youtube-research'
import { formatCalendarDate } from '../src/layout/utils/format-calendar-date'
import { formatNumber } from '../src/pages/search-performance/utils/format-snapshot-values'
import { COMPETITORS_PARTS } from '../src/pages/youtube/components/chapters/competitors/competitors-parts'
import { CHAPTERS } from '../src/pages/youtube/utils/chapters'

const INITIAL_RATIONALE = 'Motivo inventado da nota do canal de vídeos'
const CHECKED_WIDTHS = [768, 1024]
const VIEWPORT_HEIGHT = 900
const NARROW_WIDTH = 600
const COLLECTION_STEP = '1 · Coletar'
const ANALYSIS_STEP = '2 · Analisar'

test.describe('pesquisa avançada do canal YouTube', () => {
  test('sai do estado vazio e mostra os sete capítulos, os temas, as evidências, o concorrente e a lista completa', async ({
    page,
    request,
  }) => {
    const project = await createProjectViaApi(request)
    await saveChannelViaApi(request, project.id, 'youtube', {
      score: 6,
      rationale: INITIAL_RATIONALE,
      bestContent: { type: 'Tutorial', evidence: 'Evidência inventada', basis: 'fact' },
      findings: [],
    })
    const { chapters } = YOUTUBE_RESEARCH
    const youtubeUrl = `/projects/${project.id}/channels/youtube`

    const pageTabs = page.getByRole('navigation', { name: 'Abas do YouTube' })
    const initialTab = pageTabs.getByRole('link', { name: 'Pesquisa inicial', exact: true })
    const advancedTab = pageTabs.getByRole('link', { name: 'Pesquisa avançada', exact: true })
    const initial = page.getByRole('region', { name: 'Pesquisa inicial', exact: true })
    const chapterNav = page.getByRole('navigation', { name: 'Capítulos da pesquisa' })
    const dialog = page.getByRole('dialog')
    const content = page.locator('main main')

    await page.goto(youtubeUrl)

    await test.step('estado vazio: projeto sem pesquisa não tem capítulos', async () => {
      await expect(page).toHaveURL(`${youtubeUrl}/pesquisa-avancada`)
      await expect(advancedTab).toHaveAttribute('aria-current', 'page')
      await expect(content).toContainText('Nenhuma pesquisa avançada do YouTube gravada ainda.')
      await expect(chapterNav).toHaveCount(0)
      await expect(content.getByRole('heading', { level: 2 })).toHaveText([PROMPT_PANEL_TITLE])

      await initialTab.click()
      await expect(page).toHaveURL(`${youtubeUrl}/pesquisa-inicial`)
      await expect(initialTab).toHaveAttribute('aria-current', 'page')
      await expect(initial).toContainText(INITIAL_RATIONALE)

      await advancedTab.click()
      await expect(page).toHaveURL(`${youtubeUrl}/pesquisa-avancada`)
    })

    await test.step('gravação pela API: a tela passa a mostrar a pesquisa', async () => {
      await saveYoutubeResearchViaApi(request, project.id)
      await page.reload()

      await expect(chapterNav).toBeVisible()
      const bar = page.locator('[data-secao="barra"]')
      await expect(bar).toContainText(formatCalendarDate(YOUTUBE_RESEARCH.collectedAt))
      await expect(bar).toContainText(formatNumber(YOUTUBE_RESEARCH.sample.videosRead))
      await expect(bar).toContainText(formatNumber(YOUTUBE_RESEARCH.sample.commentsAnalyzed))
    })

    await test.step('sete capítulos, com Temas logo depois do Resumo e a abertura para os dois mercados', async () => {
      const labels = Object.values(CHAPTERS).map((chapter) => chapter.label)
      await expect(chapterNav.getByRole('button')).toHaveText(labels)
      await expect(chapterNav.getByRole('button').nth(1)).toHaveText(CHAPTERS.topics.label)
      await expect(content.getByRole('heading', { level: 2 })).toHaveText([PROMPT_PANEL_TITLE, ...labels])
      await expect(content.getByRole('heading', { level: 2 }).nth(2)).toHaveText(CHAPTERS.topics.label)

      const writtenChapters = Object.entries(CHAPTERS).filter(([chapterId]) => chapterId !== 'topics')
      for (const [chapterId, { label }] of writtenChapters) {
        const { opening } = chapters[chapterId as Exclude<keyof typeof CHAPTERS, 'topics'>]
        const chapter = findChapter(page, label)
        await expect(chapter).toContainText(opening.question)
        await expect(chapter.locator('[data-mercado="home"]')).toContainText(opening.answers.home)
        await expect(chapter.locator('[data-mercado="abroad"]')).toContainText(opening.answers.abroad)
      }
    })

    await test.step('temas: o quadro abre um tema, com os vídeos e o link do YouTube na lista e na leitura', async () => {
      const { topics, videos } = YOUTUBE_RESEARCH.topics!
      const topic = topics.find((candidate) => candidate.reading)!
      const topicVideos = videos.filter((video) => video.topicId === topic.id)
      const cited = topicVideos.find((video) => video.id === topic.reading!.videoIds[0])!
      const listed = topicVideos.find((video) => !topic.reading!.videoIds.includes(video.id))!
      const chapter = findChapter(page, CHAPTERS.topics.label)
      const card = chapter.locator(`#tema-${topic.id}`)
      const table = card.getByRole('table')

      await card.locator('summary').click()
      await expect(table).toBeHidden()

      await chapter.locator(`[data-topic-row="${topic.id}"]`).getByRole('button', { name: topic.name }).click()
      await expect(table).toBeInViewport()
      await expect(table.locator('tr[data-video]')).toHaveCount(topicVideos.length)

      const listLink = table.locator(`tr[data-video="${listed.id}"]`).getByRole('link', { name: listed.title })
      await expect(listLink).toHaveAttribute('href', `https://www.youtube.com/watch?v=${listed.id}`)
      await expect(listLink).toHaveAttribute('target', '_blank')

      const reading = card.getByRole('group', { name: `Leitura: ${topic.name}` })
      const readingLink = reading.getByRole('link', { name: cited.title })
      await expect(readingLink).toHaveAttribute('href', `https://www.youtube.com/watch?v=${cited.id}`)
      await expect(readingLink).toHaveAttribute('target', '_blank')
    })

    await test.step('atalho: a barra e a abertura levam ao trecho escolhido, e a conclusão diz onde ele está', async () => {
      const creatorsTitle = findChapter(page, CHAPTERS.creators.label).getByRole('heading', { level: 2 })
      await expect(creatorsTitle).not.toBeInViewport()
      await chapterNav.getByRole('button', { name: CHAPTERS.creators.label, exact: true }).click()
      await expect(creatorsTitle).toBeInViewport()
      await expect(chapterNav.getByRole('button', { name: CHAPTERS.creators.label, exact: true })).toHaveAttribute(
        'aria-current',
        'true',
      )

      const commentsTitle = page.getByRole('heading', { level: 3, name: COMPETITORS_PARTS.comments.label, exact: true })
      await expect(commentsTitle).not.toBeInViewport()
      await findChapter(page, CHAPTERS.competitors.label)
        .getByRole('navigation', { name: `Partes: ${chapters.competitors.opening.question}` })
        .getByRole('button', { name: COMPETITORS_PARTS.comments.label, exact: true })
        .click()
      await expect(commentsTitle).toBeInViewport()

      const conclusion = findConclusion(page, chapters.summary.conclusions[0].text)
      const [source] = chapters.summary.conclusions[0].evidences
      await expect(conclusion.getByRole('button', { name: CHAPTERS[source.chapterId].label, exact: true })).toBeVisible()
    })

    await test.step('evidência: fechada de início, abre com o trecho e o endereço da fonte', async () => {
      const conclusion = findConclusion(page, chapters.summary.conclusions[0].text)
      const [evidence] = chapters.summary.conclusions[0].evidences
      await expect(conclusion.getByText(evidence.text)).toHaveCount(0)
      await conclusion.getByRole('button', { name: /1 evidência/ }).click()
      await expect(conclusion.getByText(evidence.text)).toBeVisible()
      await expect(conclusion.getByRole('link', { name: evidence.sourceName })).toHaveAttribute('href', evidence.url!)

      const finding = chapters.competitors.ownChannelUse[0]
      const findingItem = findChapter(page, CHAPTERS.competitors.label)
        .getByRole('listitem')
        .filter({ has: page.getByText(finding.title, { exact: true }) })
      await expect(findingItem.getByText(finding.evidences[0].text)).toBeHidden()
      await findingItem.getByText(finding.title, { exact: true }).click()
      await expect(findingItem.getByText(finding.evidences[0].text)).toBeVisible()
    })

    await test.step('concorrente: abrir um mostra só o detalhe daquela marca', async () => {
      const competitors = findChapter(page, CHAPTERS.competitors.label)
      const firstDetail = page.getByRole('region', { name: `Detalhe de ${COMPETITOR_WITH_VIDEOS.name}`, exact: true })
      const secondDetail = page.getByRole('region', { name: `Detalhe de ${COMPETITOR_WITHOUT_VIDEOS.name}`, exact: true })
      await expect(firstDetail).toHaveCount(0)

      await findAccordionButton(competitors, COMPETITOR_WITHOUT_VIDEOS.name).click()
      await expect(secondDetail.locator(`a[href="${COMPETITOR_WITHOUT_VIDEOS.channelUrl}"]`)).toBeVisible()

      await findAccordionButton(competitors, COMPETITOR_WITH_VIDEOS.name).click()
      await expect(secondDetail).toHaveCount(0)
      await expect(firstDetail.locator(`a[href="${COMPETITOR_WITH_VIDEOS.channelUrl}"]`)).toBeVisible()
      await expect(firstDetail.locator('[data-numero="Inscritos"]')).toContainText(
        formatNumber(COMPETITOR_WITH_VIDEOS.subscribers!),
      )
    })

    await test.step('lista completa: o último vídeo só aparece nela', async () => {
      const detail = page.getByRole('region', { name: `Detalhe de ${COMPETITOR_WITH_VIDEOS.name}`, exact: true })
      const lastVideo = EVERYDAY_VIDEOS[EVERYDAY_VIDEOS.length - 1]
      await expect(dialog).toHaveCount(0)
      await expect(detail.getByText(lastVideo.title)).toHaveCount(0)

      await detail.getByRole('button', { name: `ver todos (${EVERYDAY_VIDEOS.length})`, exact: true }).click()
      await expect(dialog.getByText(lastVideo.title)).toBeVisible()
      await dialog.getByRole('button', { name: 'Fechar' }).click()
      await expect(dialog).toHaveCount(0)
      await expect(detail.getByText(lastVideo.title)).toHaveCount(0)
    })

    await test.step('aba inicial intacta: as duas abas não se misturam', async () => {
      await initialTab.click()
      await expect(page).toHaveURL(`${youtubeUrl}/pesquisa-inicial`)
      await expect(initialTab).toHaveAttribute('aria-current', 'page')
      await expect(advancedTab).not.toHaveAttribute('aria-current', 'page')
      await expect(initial).toContainText(INITIAL_RATIONALE)
      await expect(chapterNav).toHaveCount(0)

      await advancedTab.click()
      await expect(chapterNav).toBeVisible()
      await expect(initial).toHaveCount(0)
    })

    for (const width of CHECKED_WIDTHS) {
      await test.step(`largura ${width}: a página não rola para o lado com as linhas abertas`, async () => {
        await page.setViewportSize({ width, height: VIEWPORT_HEIGHT })
        await page.reload()
        await expect(chapterNav).toBeVisible()
        await expectNoHorizontalOverflow(page)
        const chapterBar = await chapterNav.locator('..').boundingBox()
        const content = await page.getByRole('main').getByRole('main').boundingBox()
        expect([chapterBar!.x, chapterBar!.width]).toEqual([content!.x, content!.width])
        const rowToggle = { name: /^(fonte|detalhe)$/ }
        await expect(page.getByRole('button', { ...rowToggle, expanded: false })).not.toHaveCount(0)

        await openEveryRow(page)
        await findAccordionButton(findChapter(page, CHAPTERS.competitors.label), COMPETITOR_WITH_VIDEOS.name).click()
        await openEveryRow(page)

        await expect(page.getByRole('button', { ...rowToggle, expanded: false })).toHaveCount(0)
        await expect(page.getByRole('button', { ...rowToggle, expanded: true })).not.toHaveCount(0)
        await expect(page.locator('[data-secao="aba-concorrente"]')).toBeVisible()
        await expectNoHorizontalOverflow(page)
      })
    }
  })

  test('passa de bloqueada para sem pesquisa, parcial e completa, e copia o prompt dos dois passos', async ({
    page,
    request,
  }) => {
    const project = await createProjectViaApi(request, { name: uniqueName('Padaria') })
    const promptParts = [project.name, project.id, API_URL, ...BAKERY_COMPETITOR_NAMES]
    const collectionStep = findStep(page, COLLECTION_STEP)
    const analysisStep = findStep(page, ANALYSIS_STEP)
    const collectionCopy = { step: collectionStep, copyLabel: 'Copiar prompt da coleta', promptLabel: 'Prompt da coleta' }
    const analysisCopy = { step: analysisStep, copyLabel: 'Copiar prompt da análise', promptLabel: 'Prompt da análise' }
    const chapterNav = page.getByRole('navigation', { name: 'Capítulos da pesquisa' })
    let emptyPanelBox: Awaited<ReturnType<typeof measureInPlace>>

    await page.goto(`/projects/${project.id}/channels/youtube/pesquisa-avancada`)

    await test.step('bloqueada: sem lista de concorrentes e com a lista ainda não aprovada', async () => {
      await expectResearchLocked(page, project.id)

      await saveCompetitorsViaApi(
        request,
        project.id,
        BAKERY_COMPETITOR_NAMES.map((name) => ({ name, role: 'main' as const })),
      )
      await page.reload()
      await expectResearchLocked(page, project.id)
    })

    await test.step('sem pesquisa: a coleta é o próximo passo e a análise fica bloqueada', async () => {
      await approveCompetitorsViaApi(request, project.id)
      await page.reload()

      await expect(collectionStep).toHaveAttribute('data-estado', 'not-done')
      await expect(collectionStep).toContainText('Próximo passo')
      await expect(collectionStep).toContainText('contraria os termos de uso do YouTube')
      await expect(analysisStep).toHaveAttribute('data-estado', 'blocked')
      await expect(analysisStep.getByRole('button')).toHaveCount(0)
      await expect(chapterNav).toHaveCount(0)
      await expectPromptCopied(page, collectionCopy, promptParts)
      emptyPanelBox = await measureInPlace(page)
    })

    await test.step('parcial: a coleta parada mostra o motivo e libera a análise', async () => {
      await saveYoutubeCollectionViaApi(request, project.id, 'partial')
      await page.reload()

      await expect(collectionStep).toHaveAttribute('data-estado', 'partial')
      await expect(collectionStep).toContainText('o teto de transcrições acabou')
      await expect(analysisStep).toHaveAttribute('data-estado', 'not-done')
      await expect(analysisStep).toContainText('Próximo passo')
      await expectPromptCopied(page, analysisCopy, promptParts)
      await page.reload()
      await measureInPlace(page, emptyPanelBox)
    })

    await test.step('bloqueada pelo YouTube: o motivo fica à vista e os cards não saem do lugar', async () => {
      await saveYoutubeCollectionViaApi(request, project.id, 'blocked')
      await page.reload()

      await expect(collectionStep.getByText(/^Não tente de novo para contornar/)).toBeVisible()
      await measureInPlace(page, emptyPanelBox)
    })

    await test.step('completa: os dois passos feitos e a conclusão leva ao capítulo', async () => {
      await saveYoutubeCollectionViaApi(request, project.id, 'complete')
      await saveYoutubeResearchViaApi(request, project.id, BAKERY_YOUTUBE_RESEARCH)
      await page.reload()

      await expect(collectionStep).toHaveAttribute('data-estado', 'done')
      await expect(analysisStep).toHaveAttribute('data-estado', 'done')
      await expect(chapterNav.getByRole('button', { name: CHAPTERS.topics.label, exact: true })).toHaveCount(0)
      await expectPromptCopied(page, collectionCopy, promptParts)
      await expectPromptCopied(page, analysisCopy, promptParts)

      await page.reload()
      await expectPanelAboveBar(page, emptyPanelBox, chapterNav)

      const [conclusion] = BAKERY_YOUTUBE_RESEARCH.chapters.summary.conclusions
      const { label } = CHAPTERS[conclusion!.evidences[0]!.chapterId]
      const chapterTitle = findChapter(page, label).getByRole('heading', { level: 2 })
      await expect(chapterTitle).not.toBeInViewport()
      await findConclusion(page, conclusion!.text).getByRole('button', { name: label, exact: true }).click()
      await expect(chapterTitle).toBeInViewport()
    })

    await test.step('canal não coletado: aparece como não medido, sem zero', async () => {
      await findAccordionButton(findChapter(page, CHAPTERS.competitors.label), UNCOLLECTED_COMPETITOR.name).click()

      const detail = page.getByRole('region', { name: `Detalhe de ${UNCOLLECTED_COMPETITOR.name}`, exact: true })
      await expect(detail.locator('[data-numero="Vídeos lidos"]')).toContainText('não medido')
      await expect(detail.locator('[data-numero="Últimos 90 dias"]')).toContainText('não medido')
      await expect(detail).toContainText('Canal não coletado: não há vídeos lidos dele.')
    })

    await test.step('tela estreita: os dois cards empilham sem rolagem lateral', async () => {
      await page.reload()
      await expect(findResearchPanel(page)).toBeVisible()
      await expectStepsStacked(page)
    })
  })

  test('mostra o material coletado fechado no fim da aba avançada, com o link de cada item', async ({ page, request }) => {
    const project = await createProjectViaApi(request, { name: uniqueName('Padaria') })
    const youtubeUrl = `/projects/${project.id}/channels/youtube`
    const section = page.getByRole('region', { name: 'Material coletado', exact: true })
    const kinds = section.getByRole('group', { name: 'Tipos de material' })
    const listRequests: string[] = []
    page.on('request', (sent) => {
      if (sent.url().includes('/research-materials/youtube/items')) listRequests.push(sent.url())
    })

    await test.step('sem material: a seção não aparece', async () => {
      const counted = page.waitForResponse((response) => response.url().endsWith('/research-materials/youtube'))
      await page.goto(`${youtubeUrl}/pesquisa-avancada`)
      await counted

      await expect(findResearchPanel(page)).toBeVisible()
      await expect(section).toHaveCount(0)
    })

    await test.step('com material: a seção chega fechada e não lê a lista', async () => {
      await saveYoutubeMaterialViaApi(request, project.id)
      await page.reload()

      await expect(section.getByRole('button', { name: 'Material coletado' })).toHaveAttribute('aria-expanded', 'false')
      expect(listRequests).toEqual([])
    })

    await test.step('aberta: tipos com contagem, link e detalhes do vídeo', async () => {
      await section.getByRole('button', { name: 'Material coletado' }).click()

      await expect(kinds.getByRole('button')).toHaveText([
        `Vídeos · ${COLLECTED_VIDEO_COUNT}`,
        'Transcrições · 1',
        'Comentários · 1',
        'Buscas · 1',
      ])
      const first = section.getByRole('listitem').filter({ hasText: UNBROKEN_VIDEO_TITLE })
      await expect(first.getByRole('link', { name: 'abrir publicação' })).toHaveAttribute('href', COLLECTED_VIDEO_URL)
      await first.getByRole('button', { name: UNBROKEN_VIDEO_TITLE }).click()
      await expect(first.getByRole('definition')).toHaveText('1500')
    })

    await test.step('"ver mais" traz a segunda página e some no fim', async () => {
      await expect(section.getByRole('button', { name: LAST_VIDEO_TITLE })).toHaveCount(0)
      await section.getByRole('button', { name: 'ver mais', exact: true }).click()

      await expect(section.getByRole('button', { name: LAST_VIDEO_TITLE })).toBeVisible()
      await expect(section.getByRole('button', { name: 'ver mais', exact: true })).toHaveCount(0)
    })

    await test.step('transcrição, comentários e busca sem link', async () => {
      await kinds.getByRole('button', { name: 'Transcrições · 1' }).click()
      await section.getByRole('button', { name: TRANSCRIPT_TITLE }).click()
      await expect(section).toContainText('Trecho inventado da transcrição')
      await expect(section).toContainText('1:05')

      await kinds.getByRole('button', { name: 'Comentários · 1' }).click()
      await section.getByRole('button', { name: COMMENTS_TITLE }).click()
      await expect(section).toContainText('Comentário inventado sobre o forno')

      await kinds.getByRole('button', { name: 'Buscas · 1' }).click()
      await expect(section).toContainText(SEARCH_TERM)
      await expect(section).toContainText('sem link na origem')
      await expect(section.getByRole('link')).toHaveCount(0)
    })

    await test.step('a 600 px a página não tem sobra com a seção fechada', async () => {
      await section.getByRole('button', { name: 'Material coletado' }).click()
      await expect(section.getByRole('button', { name: 'Material coletado' })).toHaveAttribute('aria-expanded', 'false')
      await page.setViewportSize({ width: NARROW_WIDTH, height: VIEWPORT_HEIGHT })

      await expectNoHorizontalOverflow(page)
    })

    await test.step('a 600 px a seção aberta não alarga a página', async () => {
      await section.getByRole('button', { name: 'Material coletado' }).click()
      await kinds.getByRole('button', { name: `Vídeos · ${COLLECTED_VIDEO_COUNT}` }).click()
      await section.getByRole('button', { name: UNBROKEN_VIDEO_TITLE }).click()

      await expect(section.getByRole('definition')).toHaveText('1500')
      await expectNoHorizontalOverflow(page)
    })

    await test.step('a aba da pesquisa inicial não mostra a seção', async () => {
      await page.getByRole('navigation', { name: 'Abas do YouTube' }).getByRole('link', { name: 'Pesquisa inicial', exact: true }).click()

      await expect(page).toHaveURL(`${youtubeUrl}/pesquisa-inicial`)
      await expect(section).toHaveCount(0)
    })
  })
})

function findChapter(page: Page, label: string): Locator {
  return page.getByRole('region', { name: label, exact: true })
}

function findConclusion(page: Page, text: string): Locator {
  return page.getByRole('list', { name: 'Conclusões' }).getByRole('listitem').filter({ hasText: text })
}

function findAccordionButton(chapter: Locator, competitorName: string): Locator {
  return chapter.locator('h4 > button').filter({ hasText: competitorName })
}

async function openEveryRow(page: Page) {
  await page.locator('main main').evaluate((main) => {
    const findClosedToggles = () =>
      [...main.querySelectorAll<HTMLButtonElement>('button[aria-expanded="false"]')].filter((button) => !button.closest('h4'))

    main.querySelectorAll('details').forEach((details) => (details.open = true))
    findClosedToggles().forEach((button) => button.click())
  })
}

async function expectNoHorizontalOverflow(page: Page) {
  await expect
    .poll(() =>
      page.evaluate(() =>
        [document.documentElement, ...document.querySelectorAll('main')].map(
          (element) => element.scrollWidth - element.clientWidth,
        ),
      ),
    )
    .toEqual([0, 0, 0])
}
