import { sendJson } from '../send-json'
import type { DemoCompetitor } from '../seed-demo-collection'
import { buildCategoryDocument } from './category'
import { X_DEMO_COMPANIES } from './companies'
import { buildCompetitorDocument } from './competitor'
import { buildCreatorsDocument } from './creators'
import { buildPartialCompetitorDocument } from './partial'
import { addDays, EXAMPLE_NOTE, XPeriod } from './shared'
import { buildSynthesisDocument, XDemoIndicator } from './synthesis'

const EXAMPLE_TOOL = 'example'
const PREVIOUS_ROUND_DAYS_BEFORE = 60
const PREVIOUS_ROUND_STRENGTH = 0.8
const PROJECT_DESCRIPTION =
  'Projeto de exemplo: um assistente que grava, transcreve e resume reuniões em português para times pequenos.'

export type SeededXRound = {
  projectId: string
  roundId: string
}

type SaveContext = {
  apiUrl: string
  roundPath: string
  period: XPeriod
  collectedAt: string
}

export async function createXProject(apiUrl: string, name: string, competitors: DemoCompetitor[]): Promise<string> {
  const project = await sendJson<{ id: string }>(apiUrl, 'POST', '/projects', {
    name,
    platform: 'web',
    phase: 'no_customers',
    description: PROJECT_DESCRIPTION,
  })

  await sendJson(apiUrl, 'PUT', `/projects/${project.id}/competitors`, { competitors })
  await sendJson(apiUrl, 'PUT', `/projects/${project.id}/competitors-approval`, { approved: true })
  return project.id
}

function createDemoProject(apiUrl: string, name: string) {
  const competitors = X_DEMO_COMPANIES.map(
    ({ name: companyName, role, marketFocus, services, features, audience, rationale, url }) => ({
      name: companyName,
      role,
      marketFocus,
      services,
      features,
      audience,
      rationale,
      url,
    }),
  )

  return createXProject(apiUrl, name, competitors)
}

async function createRound(apiUrl: string, projectId: string, startedAt: string): Promise<SaveContext & SeededXRound> {
  const roundsPath = `/projects/${projectId}/channels/x/rounds`
  const { id } = await sendJson<{ id: string }>(apiUrl, 'POST', roundsPath, {
    tool: EXAMPLE_TOOL,
    startedAt,
    note: EXAMPLE_NOTE,
  })
  const roundPath = `${roundsPath}/${id}`
  const response = await fetch(`${apiUrl}${roundPath}`)

  if (!response.ok) throw new Error(`GET ${roundPath} respondeu ${response.status}: ${await response.text()}`)

  const { period } = (await response.json()) as { period: XPeriod }

  return { apiUrl, projectId, roundId: id, roundPath, period, collectedAt: startedAt }
}

function buildDocumentFor({ period, collectedAt }: SaveContext, companyIndex: number, strength: number) {
  const company = X_DEMO_COMPANIES[companyIndex]
  const rivals = X_DEMO_COMPANIES.filter((other) => other !== company).map((other) => other.name)

  return buildCompetitorDocument({ company, companyIndex, period, collectedAt, rivals, strength })
}

function putCompetitor({ apiUrl, roundPath }: SaveContext, companyIndex: number, document: unknown) {
  const { name } = X_DEMO_COMPANIES[companyIndex]

  return sendJson(apiUrl, 'PUT', `${roundPath}/competitors/${encodeURIComponent(name)}`, document)
}

async function saveCompetitor(context: SaveContext, companyIndex: number, strength: number) {
  const document = buildDocumentFor(context, companyIndex, strength)

  await putCompetitor(context, companyIndex, document)
  return document
}

async function saveAllCompetitors(context: SaveContext, strength: number) {
  const documents = []

  for (const index of X_DEMO_COMPANIES.keys()) {
    documents.push(await saveCompetitor(context, index, strength))
  }

  return documents
}

async function readIndicators({ apiUrl, roundPath }: SaveContext): Promise<XDemoIndicator[]> {
  const response = await fetch(`${apiUrl}${roundPath}/indicators`)

  if (!response.ok) throw new Error(`GET ${roundPath}/indicators respondeu ${response.status}: ${await response.text()}`)

  return ((await response.json()) as { indicators: XDemoIndicator[] }).indicators
}

async function saveFullRound(round: SaveContext, strength: number) {
  const [firstCompetitor] = await saveAllCompetitors(round, strength)
  const creators = buildCreatorsDocument(round)
  const category = buildCategoryDocument(round.collectedAt)

  await sendJson(round.apiUrl, 'PUT', `${round.roundPath}/creators`, creators)
  await sendJson(round.apiUrl, 'PUT', `${round.roundPath}/category`, category)

  const synthesis = buildSynthesisDocument({
    writtenAt: round.collectedAt,
    firstName: X_DEMO_COMPANIES[0].name,
    firstCompetitor,
    creators,
    category,
    indicators: await readIndicators(round),
  })

  await sendJson(round.apiUrl, 'PUT', `${round.roundPath}/synthesis`, synthesis)
}

export async function seedCompleteXRound(apiUrl: string, now: Date): Promise<SeededXRound> {
  const startedAt = now.toISOString()
  const projectId = await createDemoProject(apiUrl, 'Exemplo X: rodada completa (dados fictícios)')
  const previousStartedAt = `${addDays(startedAt, -PREVIOUS_ROUND_DAYS_BEFORE)}T12:00:00.000Z`

  await saveFullRound(await createRound(apiUrl, projectId, previousStartedAt), PREVIOUS_ROUND_STRENGTH)

  const round = await createRound(apiUrl, projectId, startedAt)

  await saveFullRound(round, 1)
  return { projectId, roundId: round.roundId }
}

export async function seedPilotXRound(apiUrl: string, now: Date): Promise<SeededXRound> {
  const projectId = await createDemoProject(apiUrl, 'Exemplo X: só o piloto (dados fictícios)')
  const round = await createRound(apiUrl, projectId, now.toISOString())

  await saveCompetitor(round, 0, 1)
  return { projectId, roundId: round.roundId }
}

export async function seedPartialXRound(apiUrl: string, now: Date): Promise<SeededXRound> {
  const projectId = await createDemoProject(apiUrl, 'Exemplo X: coleta parcial (dados fictícios)')
  const round = await createRound(apiUrl, projectId, now.toISOString())

  await putCompetitor(round, 0, buildPartialCompetitorDocument(buildDocumentFor(round, 0, 1)))
  return { projectId, roundId: round.roundId }
}
