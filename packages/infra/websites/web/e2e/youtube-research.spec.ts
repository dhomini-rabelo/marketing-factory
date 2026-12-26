import { expect, test, type Locator, type Page } from '@playwright/test'
import { createProjectViaApi, saveChannelViaApi } from '@e2e/helpers/project-api'
import {
  COMPETITOR_WITH_VIDEOS,
  COMPETITOR_WITHOUT_VIDEOS,
  EVERYDAY_VIDEOS,
  saveYoutubeResearchViaApi,
  YOUTUBE_RESEARCH,
} from '@e2e/helpers/youtube-research'
import { formatCalendarDate } from '../src/layout/utils/format-calendar-date'
import { formatNumber } from '../src/pages/search-performance/utils/format-snapshot-values'
import { COMPETITORS_PARTS } from '../src/pages/youtube/components/chapters/competitors/competitors-parts'
import { CHAPTERS } from '../src/pages/youtube/utils/chapters'

const INITIAL_RATIONALE = 'Motivo inventado da nota do canal de vídeos'
const CHECKED_WIDTHS = [768, 1024]
const VIEWPORT_HEIGHT = 900

test.describe('pesquisa avançada do canal YouTube', () => {
  test('sai do estado vazio e mostra os seis capítulos, as evidências, o concorrente e a lista completa', async ({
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
      await expect(initialTab).toHaveAttribute('aria-current', 'page')
      await expect(initial).toContainText(INITIAL_RATIONALE)

      await advancedTab.click()
      await expect(page).toHaveURL(`${youtubeUrl}/pesquisa-avancada`)
      await expect(advancedTab).toHaveAttribute('aria-current', 'page')
      await expect(content).toContainText('Nenhuma pesquisa do YouTube gravada')
      await expect(chapterNav).toHaveCount(0)
      await expect(content.getByRole('heading', { level: 2 })).toHaveCount(0)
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

    await test.step('seis capítulos, na ordem, cada um com a pergunta e a resposta para os dois mercados', async () => {
      const labels = Object.values(CHAPTERS).map((chapter) => chapter.label)
      await expect(chapterNav.getByRole('button')).toHaveText(labels)
      await expect(content.getByRole('heading', { level: 2 })).toHaveText(labels)

      for (const [chapterId, { label }] of Object.entries(CHAPTERS)) {
        const { opening } = chapters[chapterId as keyof typeof CHAPTERS]
        const chapter = findChapter(page, label)
        await expect(chapter).toContainText(opening.question)
        await expect(chapter.locator('[data-mercado="home"]')).toContainText(opening.answers.home)
        await expect(chapter.locator('[data-mercado="abroad"]')).toContainText(opening.answers.abroad)
      }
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
      await expect(page).toHaveURL(youtubeUrl)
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
