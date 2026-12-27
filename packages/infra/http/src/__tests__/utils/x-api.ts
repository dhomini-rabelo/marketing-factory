import type { CompetitorHttp } from '@infra/http/presenters/competitor-presenter'
import type { ProjectHttp } from '@infra/http/presenters/project-presenter'
import { TestApp } from '@infra/http/__tests__/utils/create-test-app'
import { sendJson } from '@infra/http/__tests__/utils/http-client'
import { buildXRound } from '@infra/http/__tests__/utils/x-payloads'

export const X_COMPETITOR_NAMES = ['tl;dv', 'Fireflies.ai', 'Otter.ai']

const CLEANUP_SQL =
  'DELETE FROM x_round_documents; DELETE FROM x_round_competitors; DELETE FROM x_rounds; DELETE FROM competitors; DELETE FROM competitor_approvals; DELETE FROM documents; DELETE FROM projects'

const validProject = {
  name: 'Demo',
  platform: 'web',
  phase: 'no_customers',
  description: 'Projeto de demonstração',
}

function buildApprovedCompetitor(name: string) {
  return {
    name,
    role: 'main',
    marketFocus: 'Reuniões',
    services: 'Transcrição',
    features: 'Resumo',
    audience: 'Times',
    rationale: 'Aparece nas buscas',
    url: `https://${name.toLowerCase()}.example`,
  }
}

export function clearXData(app: TestApp) {
  app.database.exec(CLEANUP_SQL)
}

export async function createProject(baseUrl: string) {
  const project = await sendJson<ProjectHttp>({
    baseUrl,
    method: 'POST',
    path: '/projects',
    body: validProject,
  })

  return project.body.id
}

export async function approveCompetitors(baseUrl: string, projectId: string) {
  const saved = await sendJson<{ competitors: CompetitorHttp[] }>({
    baseUrl,
    method: 'PUT',
    path: `/projects/${projectId}/competitors`,
    body: { competitors: X_COMPETITOR_NAMES.map((name) => buildApprovedCompetitor(name)) },
  })
  await sendJson({
    baseUrl,
    method: 'PUT',
    path: `/projects/${projectId}/competitors-approval`,
    body: { approved: true },
  })

  return saved.body.competitors
}

export function buildXRoundsPath(projectId: string) {
  return `/projects/${projectId}/channels/x/rounds`
}

export function buildXCompetitorPath(roundPath: string, name: string) {
  return `${roundPath}/competitors/${encodeURIComponent(name)}`
}

export async function openXRound(baseUrl: string, projectId: string, startedAt?: string) {
  const round = await sendJson<{ id: string }>({
    baseUrl,
    method: 'POST',
    path: buildXRoundsPath(projectId),
    body: buildXRound(startedAt),
  })

  return { id: round.body.id, path: `${buildXRoundsPath(projectId)}/${round.body.id}` }
}
