import { expect, type APIRequestContext, type Page } from '@playwright/test'
import { API_URL, createProjectViaApi } from '@e2e/helpers/project-api'
import type { TiktokRoundDetails, TiktokRoundSummary } from '../../src/api/models/tiktok'

const SEED_MODULE_OUTSIDE_TYPECHECK = '../../../../http/scripts/seed-demo-tiktok'

export type TiktokVariant = 'complete' | 'twoRounds' | 'partial' | 'edgeCases' | 'pages' | 'pagesEdge'

type TiktokSeed = {
  saveTiktokRound: (apiUrl: string, projectId: string, variant: TiktokVariant) => Promise<void>
}

export type TiktokProject = {
  projectId: string
  rounds: TiktokRoundSummary[]
}

export function tiktokRoundsPath(projectId: string): string {
  return `/projects/${projectId}/channels/tiktok/rounds`
}

async function readTiktokViaApi<Body>(request: APIRequestContext, path: string): Promise<Body> {
  const response = await request.get(`${API_URL}${path}`)

  expect(response.ok(), await response.text()).toBe(true)
  return (await response.json()) as Body
}

export async function listTiktokRoundsViaApi(request: APIRequestContext, projectId: string) {
  const { rounds } = await readTiktokViaApi<{ rounds: TiktokRoundSummary[] }>(request, tiktokRoundsPath(projectId))

  return rounds
}

export function readTiktokRoundViaApi(request: APIRequestContext, projectId: string, roundId: string) {
  return readTiktokViaApi<TiktokRoundDetails>(request, `${tiktokRoundsPath(projectId)}/${roundId}`)
}

export async function createTiktokProjectViaApi(
  request: APIRequestContext,
  variant: TiktokVariant,
): Promise<TiktokProject> {
  const { id: projectId } = await createProjectViaApi(request)
  const { saveTiktokRound } = (await import(SEED_MODULE_OUTSIDE_TYPECHECK)) as TiktokSeed
  await saveTiktokRound(API_URL, projectId, variant)

  return { projectId, rounds: await listTiktokRoundsViaApi(request, projectId) }
}

function isFaviconRequest(url: string) {
  return URL.canParse(url) && new URL(url).pathname === '/favicon.ico'
}

export function watchConsoleErrors(page: Page): string[] {
  const errors: string[] = []

  page.on('console', (message) => {
    const { url } = message.location()

    if (message.type() === 'error' && !isFaviconRequest(url)) errors.push(`${message.text()} ${url}`)
  })
  page.on('pageerror', (error) => errors.push(error.message))

  return errors
}

export function findHorizontalOverflows(page: Page): Promise<string[]> {
  return page.evaluate(() => {
    const overflows: string[] = []
    let element: Element | null = document.querySelector('[aria-label="Capítulos da pesquisa"]')
    if (!element) throw new Error('Barra de capítulos não encontrada')

    while (element) {
      if (element.tagName !== 'NAV' && element.scrollWidth > element.clientWidth) {
        overflows.push(`${element.tagName}.${element.className} ${element.scrollWidth}>${element.clientWidth}`)
      }
      element = element.parentElement
    }

    return overflows
  })
}

export async function expandEverything(page: Page) {
  await page.evaluate(() => {
    document.querySelectorAll('details').forEach((details) => (details.open = true))
    document.querySelectorAll<HTMLButtonElement>('button[aria-expanded="false"]').forEach((button) => button.click())
  })
}
