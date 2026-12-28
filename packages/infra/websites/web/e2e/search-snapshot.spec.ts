import { expect, test } from '@playwright/test'
import {
  DEMO_SEARCH_PROPERTY,
  LATEST_SNAPSHOT_DAYS_AGO,
  NEAR_TOP_TEN_PAGE_COUNT,
  NEAR_TOP_TEN_QUERY_COUNT,
} from '../../../http/scripts/seed-demo-search-snapshot'
import { createProjectViaApi, saveSearchSnapshotsViaApi } from '@e2e/helpers/project-api'
import { SEO_MENU_LINK_NAME, openSeoTab } from '@e2e/helpers/seo-tabs'
import { returnToWindow } from '@e2e/helpers/window'

const QUERIES_TABLE_NAME = 'Consultas quase no top 10 (posição 8 a 20)'
const PAGES_TABLE_NAME = 'Páginas quase no top 10 (posição 8 a 20)'
const HEADER_ROW_COUNT = 1

test('abre Site no Google, copia o prompt, o agente grava dois retratos pela API e a tela mostra o mais recente e troca de retrato', async ({
  page,
  request,
}) => {
  const project = await createProjectViaApi(request)

  await page.goto(`/projects/${project.id}`)
  await page.getByRole('navigation', { name: 'Projeto' }).getByRole('link', { name: SEO_MENU_LINK_NAME }).click()
  await expect(page.getByRole('heading', { name: 'SEO', level: 1, exact: true })).toBeVisible()
  await expect(page).toHaveURL(`/projects/${project.id}/channels/seo`)
  await openSeoTab(page, 'Site no Google')
  await expect(page).toHaveURL(`/projects/${project.id}/channels/seo/site-no-google`)
  await expect(page.getByRole('main').getByRole('heading', { level: 2 })).toHaveText(['Status da pesquisa e próximo passo', 'Site no Google'])

  const siteOnGoogle = page.getByRole('region', { name: 'Site no Google' })
  await expect(siteOnGoogle.getByText('Nenhum retrato do site no Google gravado ainda.')).toBeVisible()
  await expect(siteOnGoogle.getByText('Recarregue esta tela.')).toBeVisible()
  await expect(siteOnGoogle.getByLabel('Totais do retrato')).toHaveCount(0)
  await siteOnGoogle.getByRole('button', { name: 'Copiar prompt' }).click()
  const prompt = await page.evaluate(() => navigator.clipboard.readText())
  expect(prompt).toContain(`/projects/${project.id}/search-snapshots`)

  await saveSearchSnapshotsViaApi(project.id)
  await page.reload()
  await returnToWindow(page)

  const totals = siteOnGoogle.getByLabel('Totais do retrato')
  await expect(totals.getByText('1.240', { exact: true })).toBeVisible()
  await expect(totals.getByText('58.300', { exact: true })).toBeVisible()
  await expect(totals.getByText('2,1%', { exact: true })).toBeVisible()
  await expect(totals.getByText('18,4', { exact: true })).toBeVisible()
  await expect(siteOnGoogle.getByText(DEMO_SEARCH_PROPERTY)).toBeVisible()

  const indexing = siteOnGoogle.getByLabel('Indexação', { exact: true })
  await expect(indexing.getByText('Indexadas 120')).toBeVisible()
  await expect(indexing.getByText('Não indexadas 35')).toBeVisible()

  await expect(siteOnGoogle.getByLabel('Lembrete de novo retrato')).toContainText(`${LATEST_SNAPSHOT_DAYS_AGO} dias`)
  await expect(siteOnGoogle.getByRole('button', { name: 'Copiar prompt' })).toHaveCount(1)

  await openSeoTab(page, 'Palavras-chave')
  await expect(page.getByRole('region', { name: 'Palavras-chave' }).getByRole('table', { name: QUERIES_TABLE_NAME }).getByRole('row')).toHaveCount(
    NEAR_TOP_TEN_QUERY_COUNT + HEADER_ROW_COUNT,
  )
  await openSeoTab(page, 'Desempenho dos posts')
  await expect(page.getByRole('region', { name: 'Desempenho dos posts' }).getByRole('table', { name: PAGES_TABLE_NAME }).getByRole('row')).toHaveCount(
    NEAR_TOP_TEN_PAGE_COUNT + HEADER_ROW_COUNT,
  )
  await openSeoTab(page, 'Site no Google')

  await siteOnGoogle.getByRole('button', { name: /^Coleta .*mais recente/ }).click()
  const options = siteOnGoogle.getByRole('listbox', { name: 'Retratos gravados' }).getByRole('option')
  await expect(options).toHaveCount(2)
  await expect(options.first()).toContainText('mais recente')
  await options.nth(1).click()

  await expect(page).toHaveURL(/\?snapshot=/)
  await expect(totals.getByText('980', { exact: true })).toBeVisible()
  await expect(totals.getByText('51.200', { exact: true })).toBeVisible()
})
