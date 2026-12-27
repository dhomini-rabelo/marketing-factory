import { expect, type APIRequestContext } from '@playwright/test'
import { uniqueName } from '@e2e/helpers/unique-name'
import { saveSeoRound } from '../../../../http/scripts/seed-demo-seo'
import { saveSearchSnapshots } from '../../../../http/scripts/seed-demo-search-snapshot'

export const API_URL = process.env.E2E_API_URL ?? `http://127.0.0.1:${process.env.E2E_API_PORT || '7341'}`

const HTTP_OK = 200
const HTTP_CREATED = 201

type ProjectInput = {
  name?: string
  platform?: 'web' | 'mobile' | 'both'
  phase?: 'no_customers' | 'finding_market_fit' | 'consolidated'
  description?: string
}

type CreatedProject = {
  id: string
  name: string
}

type DocumentInput = {
  title: string
  description: string
  body: string
}

export async function createProjectViaApi(
  request: APIRequestContext,
  input: ProjectInput = {},
): Promise<CreatedProject> {
  const response = await request.post(`${API_URL}/projects`, {
    data: {
      name: input.name ?? uniqueName('Projeto'),
      platform: input.platform ?? 'web',
      phase: input.phase ?? 'no_customers',
      description: input.description ?? 'Projeto criado pelo e2e',
    },
  })
  expect(response.status()).toBe(HTTP_CREATED)
  return (await response.json()) as CreatedProject
}

export async function saveDocumentViaApi(
  request: APIRequestContext,
  projectId: string,
  document: DocumentInput,
): Promise<{ wasCreated: boolean }> {
  const response = await request.put(`${API_URL}/projects/${projectId}/documents`, { data: document })
  expect([HTTP_OK, HTTP_CREATED]).toContain(response.status())
  return { wasCreated: response.status() === HTTP_CREATED }
}

type PostStatusInput = {
  date: string
  title: string
  generated: boolean
  content?: string
}

export async function savePostStatusViaApi(
  request: APIRequestContext,
  projectId: string,
  input: PostStatusInput,
): Promise<void> {
  const response = await request.patch(`${API_URL}/projects/${projectId}/calendar/post-status`, { data: input })
  expect(response.status()).toBe(HTTP_OK)
}

type PostImageInput = {
  date: string
  title: string
  slot: number
  mimeType: string
  bytes: Buffer
}

export async function savePostImageViaApi(
  request: APIRequestContext,
  projectId: string,
  input: PostImageInput,
): Promise<{ slot: number; mime: string; size: number }> {
  const query = new URLSearchParams({ date: input.date, title: input.title, slot: String(input.slot) })
  const response = await request.post(`${API_URL}/projects/${projectId}/calendar/post-images?${query}`, {
    headers: { 'Content-Type': input.mimeType },
    data: input.bytes,
  })
  expect(response.status()).toBe(HTTP_CREATED)
  return (await response.json()) as { slot: number; mime: string; size: number }
}

export type ChannelFindingInput = {
  competitor: string
  aspect: 'format' | 'topic' | 'frequency' | 'performance' | 'cta'
  kind: 'fact' | 'hypothesis'
  statement: string
  url?: string
  excerpt?: string
  tool?: string
}

export type ChannelAnalysisInput = {
  score: number
  rationale: string
  bestContent: { type: string; evidence: string; basis: 'fact' | 'hypothesis' }
  findings: ChannelFindingInput[]
}

export type CompetitorInput = {
  name: string
  role: 'main' | 'secondary'
  marketFocus?: string
  services?: string
  features?: string
  audience?: string
  rationale?: string
  url?: string
}

type ChannelSummary = {
  channel: string
  collected: boolean
  score: number | null
  partial: boolean
}

export async function saveChannelViaApi(
  request: APIRequestContext,
  projectId: string,
  channel: string,
  analysis: ChannelAnalysisInput,
): Promise<{ wasCreated: boolean }> {
  const response = await request.put(`${API_URL}/projects/${projectId}/channels/${channel}`, { data: analysis })
  expect([HTTP_OK, HTTP_CREATED]).toContain(response.status())
  return { wasCreated: response.status() === HTTP_CREATED }
}

export async function listChannelsViaApi(request: APIRequestContext, projectId: string): Promise<ChannelSummary[]> {
  const response = await request.get(`${API_URL}/projects/${projectId}/channels`)
  expect(response.status()).toBe(HTTP_OK)
  return ((await response.json()) as { channels: ChannelSummary[] }).channels
}

export async function saveCompetitorsViaApi(
  request: APIRequestContext,
  projectId: string,
  competitors: CompetitorInput[],
): Promise<{ wasCreated: boolean }> {
  const response = await request.put(`${API_URL}/projects/${projectId}/competitors`, {
    data: {
      competitors: competitors.map((competitor) => ({
        marketFocus: `Foco de ${competitor.name}`,
        services: `Serviços de ${competitor.name}`,
        features: `Features de ${competitor.name}`,
        audience: `Público de ${competitor.name}`,
        rationale: `Motivo de ${competitor.name}`,
        ...competitor,
      })),
    },
  })
  expect([HTTP_OK, HTTP_CREATED]).toContain(response.status())
  return { wasCreated: response.status() === HTTP_CREATED }
}

export async function approveCompetitorsViaApi(request: APIRequestContext, projectId: string): Promise<void> {
  const response = await request.put(`${API_URL}/projects/${projectId}/competitors-approval`, {
    data: { approved: true },
  })
  expect(response.status()).toBe(HTTP_OK)
}

export async function saveSeoRoundViaApi(projectId: string): Promise<void> {
  await saveSeoRound(API_URL, projectId, 'complete')
}

export async function saveSearchSnapshotsViaApi(projectId: string): Promise<void> {
  await saveSearchSnapshots(API_URL, projectId)
}
