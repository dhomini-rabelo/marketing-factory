import { expect, test, type Locator } from '@playwright/test'
import { createProjectViaApi, saveChannelViaApi } from '@e2e/helpers/project-api'
import { saveYoutubeResearchViaApi, YOUTUBE_RESEARCH } from '@e2e/helpers/youtube-research'
import { formatCalendarDate, formatNumber } from '../src/pages/search-performance/utils/format-snapshot-values'

const INITIAL_RATIONALE = 'Motivo inventado da nota do canal de vídeos'
const OVERVIEW_BLOCK_TITLES = [
  'Comparativo dos concorrentes',
  'Conclusões',
  'Vídeos dos concorrentes que renderam',
  'Criadores para abordar',
  'Quem faz vídeo',
  'Tipos e temas',
  'Buscas e sugestões',
  'O que dizem das marcas',
  'O que o público pergunta',
  'Lacunas e plano',
  'Limites',
]

test.describe('pesquisa avançada do canal YouTube', () => {
  test('sai do estado vazio, mostra a pesquisa gravada, o concorrente e as listas completas', async ({ page, request }) => {
    const project = await createProjectViaApi(request)
    await saveChannelViaApi(request, project.id, 'youtube', {
      score: 6,
      rationale: INITIAL_RATIONALE,
      bestContent: { type: 'Tutorial', evidence: 'Evidência inventada', basis: 'fact' },
      findings: [],
    })
    const [firstCompetitor, secondCompetitor] = YOUTUBE_RESEARCH.competitors
    const youtubeUrl = `/projects/${project.id}/channels/youtube`

    const pageTabs = page.getByRole('navigation', { name: 'Abas do YouTube' })
    const initialTab = pageTabs.getByRole('link', { name: 'Pesquisa inicial', exact: true })
    const advancedTab = pageTabs.getByRole('link', { name: 'Pesquisa avançada', exact: true })
    const initial = page.getByRole('region', { name: 'Pesquisa inicial', exact: true })
    const advanced = page.getByRole('region', { name: 'Pesquisa avançada', exact: true })
    const overviewButton = advanced.getByRole('button', { name: 'Visão geral', exact: true })
    const overview = advanced.locator('[data-secao="visao-geral"]')
    const detail = advanced.locator('[data-secao="aba-concorrente"]')
    const dialog = page.getByRole('dialog')

    await page.goto(youtubeUrl)

    await test.step('estado vazio: projeto sem pesquisa não tem visão geral nem concorrentes', async () => {
      await expect(initialTab).toHaveAttribute('aria-current', 'page')
      await expect(initial).toContainText(INITIAL_RATIONALE)

      await advancedTab.click()
      await expect(page).toHaveURL(`${youtubeUrl}/pesquisa-avancada`)
      await expect(advancedTab).toHaveAttribute('aria-current', 'page')
      await expect(advanced).toContainText('Nenhuma pesquisa')
      await expect(overviewButton).toHaveCount(0)
      await expect(advanced.getByRole('heading', { level: 3 })).toHaveCount(0)
    })

    await test.step('gravação pela API: a tela passa a mostrar a pesquisa', async () => {
      await saveYoutubeResearchViaApi(request, project.id)
      await page.reload()

      await expect(overviewButton).toHaveAttribute('aria-pressed', 'true')
      for (const { name } of YOUTUBE_RESEARCH.competitors) {
        await expect(advanced.getByRole('button', { name, exact: true })).toHaveAttribute('aria-pressed', 'false')
      }
      await expect(advanced).toContainText(formatCalendarDate(YOUTUBE_RESEARCH.collectedAt))
      await expect(advanced).toContainText(formatNumber(YOUTUBE_RESEARCH.sample.commentsAnalyzed))
    })

    await test.step('troca de aba: a pesquisa inicial e a avançada não se misturam', async () => {
      await initialTab.click()
      await expect(page).toHaveURL(youtubeUrl)
      await expect(initialTab).toHaveAttribute('aria-current', 'page')
      await expect(advancedTab).not.toHaveAttribute('aria-current', 'page')
      await expect(initial).toContainText(INITIAL_RATIONALE)
      await expect(advanced).toHaveCount(0)

      await advancedTab.click()
      await expect(page).toHaveURL(`${youtubeUrl}/pesquisa-avancada`)
      await expect(overview).toBeVisible()
      await expect(initial).toHaveCount(0)
    })

    await test.step('visão geral: onze blocos numerados com os valores do documento', async () => {
      await expect(overview.getByRole('heading', { level: 3 })).toHaveText(OVERVIEW_BLOCK_TITLES)
      for (const [index, title] of OVERVIEW_BLOCK_TITLES.entries()) {
        await expect(findBlock(overview, title).locator('header > span').first()).toHaveText(String(index + 1))
      }

      const channelTable = findBlock(overview, 'Comparativo dos concorrentes').getByRole('table').first()
      for (const competitor of YOUTUBE_RESEARCH.competitors) {
        const row = channelTable.getByRole('row').filter({ hasText: competitor.name })
        await expect(row).toContainText(formatNumber(competitor.subscribers!))
        await expect(row).toContainText(formatNumber(competitor.maxViews!))
      }
      const conclusions = findBlock(overview, 'Conclusões')
      await expect(conclusions).toContainText(YOUTUBE_RESEARCH.recommendation.title!)
      await expect(conclusions).toContainText(YOUTUBE_RESEARCH.conclusions[0].title!)
      await expect(findBlock(overview, 'Criadores para abordar')).toContainText(YOUTUBE_RESEARCH.creators[0].name)
      await expect(findBlock(overview, 'Lacunas e plano')).toContainText(YOUTUBE_RESEARCH.gaps[0].title)
    })

    await test.step('ver todas: abre a lista completa de falas e fecha', async () => {
      await expect(dialog).toHaveCount(0)
      await findBlock(overview, 'O que dizem das marcas').getByRole('button', { name: /^ver todas/i }).click()
      for (const statement of YOUTUBE_RESEARCH.statements) {
        await expect(dialog).toContainText(statement.text)
      }
      await dialog.getByRole('button', { name: 'Fechar' }).click()
      await expect(dialog).toHaveCount(0)
    })

    await test.step('concorrente: o botão abre o detalhe só daquela marca', async () => {
      const competitorButton = advanced.getByRole('button', { name: secondCompetitor.name, exact: true })
      await competitorButton.click()
      await expect(competitorButton).toHaveAttribute('aria-pressed', 'true')
      await expect(overviewButton).toHaveAttribute('aria-pressed', 'false')
      await expect(overview).toHaveCount(0)
      await expect(detail.getByRole('heading', { level: 2, name: secondCompetitor.name, exact: true })).toBeVisible()
      await expect(detail.locator(`a[href="${secondCompetitor.channelUrl}"]`)).toBeVisible()
      await expect(detail.locator('[data-numero="Inscritos"]')).toContainText(formatNumber(secondCompetitor.subscribers!))
      await expect(detail).not.toContainText(firstCompetitor.videos[0].title)
    })

    await test.step('ver todos no detalhe: o último vídeo só aparece na lista completa', async () => {
      const lastVideo = secondCompetitor.videos[secondCompetitor.videos.length - 1]
      await expect(detail.getByText(lastVideo.title)).toHaveCount(0)

      await detail.getByRole('button', { name: new RegExp(`\\(${secondCompetitor.videos.length}\\)$`) }).click()
      await expect(dialog.getByText(lastVideo.title)).toBeVisible()
      await dialog.getByRole('button', { name: 'Fechar' }).click()
      await expect(dialog).toHaveCount(0)
      await expect(detail.getByText(lastVideo.title)).toHaveCount(0)

      await overviewButton.click()
      await expect(overview).toBeVisible()
      await expect(detail).toHaveCount(0)
    })
  })
})

function findBlock(overview: Locator, title: string): Locator {
  return overview.locator('section').filter({ has: overview.page().getByRole('heading', { level: 3, name: title, exact: true }) })
}
