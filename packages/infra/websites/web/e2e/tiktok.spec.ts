import { expect, test } from '@playwright/test'
import { createProjectViaApi, saveChannelViaApi, type ChannelAnalysisInput } from '@e2e/helpers/project-api'

const START_TITLE = 'Comece pela pesquisa do TikTok'
const RATIONALE = 'Dois concorrentes publicam vídeo toda semana.'

const analysis: ChannelAnalysisInput = {
  score: 7,
  rationale: RATIONALE,
  bestContent: { type: 'Demonstração curta', evidence: 'Vídeos mais vistos dos perfis.', basis: 'fact' },
  findings: [],
}

test('a project without initial research reaches the script from the sidebar', async ({ page, request }) => {
  const project = await createProjectViaApi(request)

  await page.goto(`/projects/${project.id}`)
  await page.getByRole('complementary').getByRole('link', { name: /TikTok/ }).click()

  await expect(page).toHaveURL(`/projects/${project.id}/channels/tiktok`)
  await expect(page.getByRole('heading', { name: 'TikTok', level: 1 })).toBeVisible()
  await expect(page.getByRole('region', { name: START_TITLE })).toContainText('ainda não há rodada')
  await expect(page.getByRole('button', { name: 'Copiar o roteiro inteiro (33 consultas)' })).toBeVisible()
  await expect(page.getByText('Roteiro feito para a categoria de reuniões.')).toBeVisible()
  await expect(page.getByRole('button', { name: /^Modelo da consulta/ })).toHaveCount(33)
  await expect(page.getByRole('region', { name: 'Pesquisa inicial' })).toContainText('Este canal ainda não foi coletado.')
})

test('a project with initial research shows the score in the last part', async ({ page, request }) => {
  const project = await createProjectViaApi(request)
  await saveChannelViaApi(request, project.id, 'tiktok', analysis)

  await page.goto(`/projects/${project.id}/channels/tiktok`)

  const research = page.getByRole('region', { name: 'Pesquisa inicial' })
  await expect(research.getByLabel('Nota 7 de 10')).toBeVisible()
  await expect(research.getByText(RATIONALE)).toBeVisible()
  await expect(page.getByText(/^Coletado /)).toHaveCount(1)
})

test('copying the prompt confirms it and takes the project with it', async ({ page, request }) => {
  const project = await createProjectViaApi(request)

  await page.goto(`/projects/${project.id}/channels/tiktok`)
  const start = page.getByRole('region', { name: START_TITLE })
  await start.getByRole('button', { name: 'Copiar prompt' }).click()

  await expect(start.getByRole('button', { name: 'Copiado' })).toBeVisible()
  expect(await page.evaluate(() => navigator.clipboard.readText())).toContain(project.id)
})
