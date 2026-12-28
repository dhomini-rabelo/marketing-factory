import { expect, test, type APIRequestContext, type Page } from '@playwright/test'
import {
  API_URL,
  approveCompetitorsViaApi,
  createProjectViaApi,
  saveChannelViaApi,
  saveCompetitorsViaApi,
  saveDocumentViaApi,
  type ChannelAnalysisInput,
} from '@e2e/helpers/project-api'
import {
  expectPromptCopied,
  expectResearchLocked,
  expectStepsStacked,
  findStep,
  measureInPlace,
} from '@e2e/helpers/research-panel'
import { uniqueName } from '@e2e/helpers/unique-name'

const COMPETITOR_NAMES = ['Ateliê Alfa', 'Oficina Beta']
const COLLECTION_TITLE = 'Anúncios coleta'
const COLLECTION_BODY = 'Anúncio inventado pelo e2e.'
const OTHER_DOCUMENT_TITLE = 'Anúncios de Natal'
const PARTIAL_COLLECTION = 'Coleta parcial de Anúncios: 1 concorrente inventado'
const COMPLETE_COLLECTION = 'Coleta completa de Anúncios: 2 concorrentes inventados'
const LINKED_RATIONALE = 'Pela coleta de Anúncios: 2 de 2 concorrentes lidos.'
const UNLINKED_RATIONALE = 'Dois concorrentes anunciam com frequência.'
const NO_COLLECTION_SENTENCE =
  'A análise desta página não tem coleta registrada. Registre a coleta no passo 1 para refazê-la.'
const UNLINKED_SENTENCE = 'Não há registro de que a análise desta página usou a coleta do passo 1.'
const EMPTY_MESSAGE = 'Nenhuma pesquisa de Anúncios gravada ainda.'
const COLLECTION_PROMPT_OPENING = 'Você vai preparar e fazer a coleta de anúncios dos concorrentes'
const ANALYSIS_PROMPT_OPENING = 'Você vai analisar a coleta de anúncios já gravada'

function adsPath(projectId: string) {
  return `/projects/${projectId}/channels/ads`
}

function saveCompetitors(request: APIRequestContext, projectId: string) {
  return saveCompetitorsViaApi(
    request,
    projectId,
    COMPETITOR_NAMES.map((name) => ({ name, role: 'main' as const })),
  )
}

function buildAnalysis(rationale: string): ChannelAnalysisInput {
  return {
    score: 9,
    rationale,
    bestContent: { type: 'Imagem com convite para teste', evidence: 'Um anúncio visto.', basis: 'fact' },
    findings: [
      {
        competitor: COMPETITOR_NAMES[0],
        aspect: 'format',
        kind: 'fact',
        statement: 'Os anúncios usam uma foto da bancada.',
        url: 'https://biblioteca.example/anuncio/1001',
        excerpt: 'Reserve seu horário',
        tool: 'Navegador sem login',
      },
    ],
  }
}

function saveAnalysis(request: APIRequestContext, projectId: string, rationale: string) {
  return saveChannelViaApi(request, projectId, 'ads', buildAnalysis(rationale))
}

function saveCollection(request: APIRequestContext, projectId: string, description: string) {
  return saveDocumentViaApi(request, projectId, { title: COLLECTION_TITLE, description, body: COLLECTION_BODY })
}

function stepsOf(page: Page) {
  const collectionStep = findStep(page, '1 · Coletar')
  const analysisStep = findStep(page, '2 · Analisar')

  return {
    collectionStep,
    analysisStep,
    collectionCopy: { step: collectionStep, copyLabel: 'Copiar prompt da coleta', promptLabel: 'Prompt da coleta' },
    analysisCopy: { step: analysisStep, copyLabel: 'Copiar prompt da análise', promptLabel: 'Prompt da análise' },
  }
}

test('passa de bloqueada a completa e copia os dois prompts', async ({ page, request }) => {
  const project = await createProjectViaApi(request, { name: uniqueName('Oficina') })
  const promptParts = [project.name, project.id, API_URL, ...COMPETITOR_NAMES]
  const { collectionStep, analysisStep, collectionCopy, analysisCopy } = stepsOf(page)
  let emptyPanelBox: Awaited<ReturnType<typeof measureInPlace>>

  await page.goto(adsPath(project.id))

  await test.step('bloqueada: sem lista de concorrentes e com a lista ainda não aprovada', async () => {
    await expectResearchLocked(page, project.id)

    await saveCompetitors(request, project.id)
    await page.reload()
    await expectResearchLocked(page, project.id)
  })

  await test.step('sem coleta: a coleta é o próximo passo e a análise fica bloqueada', async () => {
    await approveCompetitorsViaApi(request, project.id)
    await page.reload()

    await expect(collectionStep).toHaveAttribute('data-estado', 'not-done')
    await expect(collectionStep).toContainText('Próximo passo')
    await expect(analysisStep).toHaveAttribute('data-estado', 'blocked')
    await expect(analysisStep.getByRole('button')).toHaveCount(0)
    await expect(page.getByText(EMPTY_MESSAGE)).toBeVisible()
    await expectPromptCopied(page, collectionCopy, [...promptParts, COLLECTION_PROMPT_OPENING])
    await page.reload()
    emptyPanelBox = await measureInPlace(page)
  })

  await test.step('coleta parcial: libera a análise sem tirar os cards do lugar', async () => {
    await saveCollection(request, project.id, PARTIAL_COLLECTION)
    await page.reload()

    await expect(collectionStep).toHaveAttribute('data-estado', 'partial')
    await expect(analysisStep).toHaveAttribute('data-estado', 'not-done')
    await expect(analysisStep).toContainText('Próximo passo')
    await expectPromptCopied(page, analysisCopy, [...promptParts, ANALYSIS_PROMPT_OPENING])
    await page.reload()
    await measureInPlace(page, emptyPanelBox)
  })

  await test.step('com a análise da coleta: o passo 2 fica feito', async () => {
    await saveAnalysis(request, project.id, LINKED_RATIONALE)
    await page.reload()

    await expect(page.getByText(LINKED_RATIONALE)).toBeVisible()
    await expect(collectionStep).toHaveAttribute('data-estado', 'partial')
    await expect(analysisStep).toHaveAttribute('data-estado', 'done')
    await measureInPlace(page, emptyPanelBox)
  })

  await test.step('coleta mais nova que a análise: o passo 2 volta a ser o próximo', async () => {
    await saveCollection(request, project.id, COMPLETE_COLLECTION)
    await page.reload()

    await expect(collectionStep).toHaveAttribute('data-estado', 'done')
    await expect(analysisStep).toHaveAttribute('data-estado', 'outdated')
    await expect(analysisStep).toContainText('Próximo passo')
    await measureInPlace(page, emptyPanelBox)
  })

  await test.step('tela estreita: os dois cards empilham e o painel não transborda', async () => {
    await page.reload()
    await expect(analysisStep).toHaveAttribute('data-estado', 'outdated')
    await expectStepsStacked(page)
  })
})

test('análise sem coleta, e análise substituída pela pesquisa inicial', async ({ page, request }) => {
  const project = await createProjectViaApi(request, { name: uniqueName('Oficina') })
  await saveCompetitors(request, project.id)
  await approveCompetitorsViaApi(request, project.id)
  await saveAnalysis(request, project.id, UNLINKED_RATIONALE)
  const { collectionStep, analysisStep } = stepsOf(page)

  await page.goto(adsPath(project.id))

  await test.step('análise sem coleta: o passo 2 pede a coleta', async () => {
    await expect(collectionStep).toHaveAttribute('data-estado', 'not-done')
    await expect(analysisStep).toHaveAttribute('data-estado', 'blocked')
    await expect(analysisStep.getByText(NO_COLLECTION_SENTENCE)).toBeVisible()
    await measureInPlace(page)
  })

  await test.step('coleta completa e análise dela: os dois passos feitos', async () => {
    await saveCollection(request, project.id, COMPLETE_COLLECTION)
    await saveAnalysis(request, project.id, LINKED_RATIONALE)
    await page.reload()

    await expect(collectionStep).toHaveAttribute('data-estado', 'done')
    await expect(analysisStep).toHaveAttribute('data-estado', 'done')
    await expect(analysisStep.getByText(UNLINKED_SENTENCE)).toHaveCount(0)
  })

  await test.step('análise substituída: o passo 2 volta a não feito', async () => {
    await saveAnalysis(request, project.id, UNLINKED_RATIONALE)
    await page.reload()

    await expect(analysisStep).toHaveAttribute('data-estado', 'not-done')
    await expect(analysisStep.getByText(UNLINKED_SENTENCE)).toBeVisible()
    await measureInPlace(page)
  })
})

test('a coleta fica no canal', async ({ page, request }) => {
  const project = await createProjectViaApi(request)
  await saveDocumentViaApi(request, project.id, {
    title: OTHER_DOCUMENT_TITLE,
    description: 'Ideias inventadas pelo e2e',
    body: 'Ideias de anúncios para o Natal.',
  })
  await saveCollection(request, project.id, COMPLETE_COLLECTION)

  await page.goto(`/projects/${project.id}`)
  await expect(page.getByRole('button', { name: new RegExp(OTHER_DOCUMENT_TITLE) })).toBeVisible()
  await expect(page.getByRole('button', { name: new RegExp(COLLECTION_TITLE) })).toHaveCount(0)

  await page.goto(adsPath(project.id))
  const collections = page.getByRole('region', { name: 'Coleta de anúncios' })
  await expect(collections.getByRole('listitem')).toHaveCount(1)
  const collection = collections.getByRole('button', { name: new RegExp(COLLECTION_TITLE) })
  await collection.click()
  await expect(collection).toHaveAttribute('aria-expanded', 'true')
  await expect(collections.getByText(COLLECTION_BODY)).toBeVisible()
})
