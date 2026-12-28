import { expect, test } from '@playwright/test'
import { CLINIC_CHAPTERS, CLINIC_COMPETITOR_NAMES, saveMarketChapterViaApi } from '@e2e/helpers/market-research'
import { API_URL, approveCompetitorsViaApi, createProjectViaApi, saveCompetitorsViaApi } from '@e2e/helpers/project-api'
import {
  expectPromptCopied,
  expectResearchLocked,
  expectStepsStacked,
  findStep,
  measureInPlace,
} from '@e2e/helpers/research-panel'
import { uniqueName } from '@e2e/helpers/unique-name'
import { MARKET_CHAPTERS } from '../src/pages/project-home/utils/market-chapters'

const RESEARCH_STEP = '1 · Pesquisar'
const SUMMARY_STEP = '2 · Resumir'

test.describe('pesquisa avançada de Início', () => {
  test('passa de bloqueada para sem pesquisa, parcial e completa, e copia o prompt dos dois passos', async ({
    page,
    request,
  }) => {
    const project = await createProjectViaApi(request, { name: uniqueName('Agenda de clínica') })
    const promptParts = [project.name, project.id, API_URL, ...CLINIC_COMPETITOR_NAMES]
    const researchStep = findStep(page, RESEARCH_STEP)
    const summaryStep = findStep(page, SUMMARY_STEP)
    const researchCopy = { step: researchStep, copyLabel: 'Copiar prompt do Grok', promptLabel: 'Prompt para o Grok' }
    const summaryCopy = {
      step: summaryStep,
      copyLabel: 'Copiar prompt do Claude Code',
      promptLabel: 'Prompt para o Claude Code',
    }
    const chapterNav = page.getByRole('navigation', { name: 'Capítulos da pesquisa' })
    const emptyMessage = page.getByText('Nenhuma pesquisa de mercado gravada ainda para este projeto.')

    let emptyPanelBox: Awaited<ReturnType<typeof measureInPlace>>

    await page.goto(`/projects/${project.id}/pesquisa-avancada`)

    await test.step('bloqueada: sem lista de concorrentes e com a lista ainda não aprovada', async () => {
      await expect(emptyMessage).toBeVisible()
      await expectResearchLocked(page, project.id)

      await saveCompetitorsViaApi(
        request,
        project.id,
        CLINIC_COMPETITOR_NAMES.map((name) => ({ name, role: 'main' as const })),
      )
      await page.reload()
      await expectResearchLocked(page, project.id)
    })

    await test.step('sem pesquisa: o passo 1 é o próximo, o 2 fica bloqueado e o prompt do Grok é copiado', async () => {
      await approveCompetitorsViaApi(request, project.id)
      await page.reload()

      await expect(researchStep).toHaveAttribute('data-estado', 'not-done')
      await expect(researchStep).toContainText('Próximo passo')
      await expect(summaryStep).toHaveAttribute('data-estado', 'blocked')
      await expect(summaryStep.getByRole('button')).toHaveCount(0)
      await expect(chapterNav).toHaveCount(0)
      await expectPromptCopied(page, researchCopy, promptParts)
      await page.reload()
      emptyPanelBox = await measureInPlace(page)
    })

    await test.step('parcial: só o capítulo gravado aparece e o Resumo continua bloqueado', async () => {
      await saveMarketChapterViaApi(request, project.id, 'market')
      await page.reload()

      await expect(chapterNav.getByRole('button')).toHaveText([MARKET_CHAPTERS.market.label])
      await expect(researchStep).toHaveAttribute('data-estado', 'partial')
      await expect(researchStep).toContainText('1 de 3 capítulos gravados.')
      await expect(summaryStep).toHaveAttribute('data-estado', 'blocked')
      await expect(summaryStep).toContainText(
        `Falta gravar: ${MARKET_CHAPTERS.customers.label}, ${MARKET_CHAPTERS.competitors.label}.`,
      )
      await measureInPlace(page, emptyPanelBox)
    })

    await test.step('três capítulos: o Resumo vira o próximo passo e os dois prompts são copiados', async () => {
      await saveMarketChapterViaApi(request, project.id, 'customers')
      await saveMarketChapterViaApi(request, project.id, 'competitors')
      await page.reload()

      await expect(researchStep).toHaveAttribute('data-estado', 'done')
      await expect(summaryStep).toHaveAttribute('data-estado', 'not-done')
      await expect(summaryStep).toContainText('Próximo passo')
      await expectPromptCopied(page, summaryCopy, promptParts)
      await expectPromptCopied(page, researchCopy, promptParts)
      await page.reload()
      await measureInPlace(page, emptyPanelBox)
    })

    await test.step('completa: a conclusão do Resumo leva ao capítulo da evidência', async () => {
      await saveMarketChapterViaApi(request, project.id, 'summary')
      await page.reload()

      await expect(summaryStep).toHaveAttribute('data-estado', 'done')
      await expect(chapterNav.getByRole('button')).toHaveText(Object.values(MARKET_CHAPTERS).map(({ label }) => label))
      const fullPanelBox = await measureInPlace(page, emptyPanelBox)
      const chapterNavBox = await chapterNav.boundingBox()
      expect(fullPanelBox.y + fullPanelBox.height).toBeLessThanOrEqual(chapterNavBox!.y)

      const [conclusion] = CLINIC_CHAPTERS.summary.conclusions
      const [evidence] = conclusion!.evidences
      const chapterTitle = page
        .getByRole('region', { name: MARKET_CHAPTERS[evidence!.chapterId].label, exact: true })
        .getByRole('heading', { level: 2 })
      await expect(chapterTitle).not.toBeInViewport()
      await page
        .getByRole('list', { name: 'Conclusões' })
        .getByRole('listitem')
        .filter({ hasText: conclusion!.text })
        .getByRole('button', { name: MARKET_CHAPTERS[evidence!.chapterId].label, exact: true })
        .click()
      await expect(chapterTitle).toBeInViewport()
    })

    await test.step('tela estreita: os passos empilham e o prompt aberto não estoura a largura', async () => {
      await page.reload()
      await expectStepsStacked(page)
    })
  })
})
