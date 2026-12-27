import { expect, test, type APIRequestContext, type Page } from '@playwright/test'
import {
  findCompetitorIdViaApi,
  instagramCollectionsUrl,
  openInstagramCollectionViaApi,
  reelUrl,
  saveInstagramPostViaApi,
  saveInstagramSessionViaApi,
} from '@e2e/helpers/instagram-api'
import { approveCompetitorsViaApi, createProjectViaApi, saveCompetitorsViaApi } from '@e2e/helpers/project-api'

const COMPETITOR_NAME = 'Fireflies'
const COMPETITOR_HANDLE = 'fireflies_ai'
const FIRST_STARTED_AT = '2026-03-10'
const BRAND_CODE = 'DAAAAAAAAA1'
const EMPTY_TEXT = 'Ainda não há coleta avançada do Instagram.'

test('leva a coleta do Instagram dos prompts ao acervo gravado pela API', async ({ page, request }) => {
  const project = await createProjectWithCompetitor(request)
  await page.goto(`/projects/${project.id}/channels/instagram`)
  await expect(page.getByText(EMPTY_TEXT)).toBeVisible()

  await expect(page.getByRole('button', { name: 'Marque o aviso para copiar o 1' })).toBeDisabled()
  expect(await copyPrompt(page, 'Copiar prompt 2')).toContain(instagramCollectionsUrl(project.id))
  await page.getByRole('checkbox', { name: 'Li o aviso (libera o prompt do Grok)' }).check()
  expect(await copyPrompt(page, 'Copiar prompt 1')).toContain(instagramCollectionsUrl(project.id))

  await saveFirstPartViaApi(request, project.id)
  await page.reload()

  await expect(page.getByText(EMPTY_TEXT)).toBeHidden()
  const grok = page.getByRole('region', { name: 'Etapa 1: Grok' })
  await expect(grok.getByText('Parou no meio')).toBeVisible()
  await expect(grok.getByText('1 sessão · 1 de 120 páginas do Grok')).toBeVisible()
  await expect(grok.getByText('Falta no Grok: Tema transcrição.')).toBeVisible()
  const measures = page.getByRole('list', { name: 'Medidas da coleta' })
  await expect(measures).toContainText('1 post no acervo')
  await expect(measures).toContainText('0 de 27 perguntas com resposta')
  await expect(page.getByRole('heading', { name: 'Acervo de posts por tema' })).toBeVisible()
  await expect(page.getByText('1 post real em 1 de 24 temas')).toBeVisible()
  await expect(page.getByRole('link', { name: `instagram.com/reel/${BRAND_CODE} ↗` }).first()).toHaveAttribute(
    'href',
    reelUrl(BRAND_CODE),
  )
})

async function createProjectWithCompetitor(request: APIRequestContext): Promise<{ id: string }> {
  const project = await createProjectViaApi(request)
  await saveCompetitorsViaApi(request, project.id, [{ name: COMPETITOR_NAME, role: 'main' }])
  await approveCompetitorsViaApi(request, project.id)
  return project
}

async function copyPrompt(page: Page, button: string): Promise<string> {
  await page.getByRole('button', { name: button }).click()
  return page.evaluate(() => navigator.clipboard.readText())
}

async function saveFirstPartViaApi(request: APIRequestContext, projectId: string): Promise<void> {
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
}
