import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { beforeAll, describe, expect, it } from 'vitest'

const API_URL = process.env.LINKEDIN_API_URL ?? 'http://127.0.0.1:7341'
const UNREACHABLE_MESSAGE = 'API fora do ar: suba `pnpm dev` com DATABASE_PATH temporário'
const CREATED = 201
const OK = 200
const BAD_REQUEST = 400
const CALLY_ANALYSIS_PATH = '../coletas/2026-12-24-2/analise.json'
const JSON_BLOCK = /```json\n([\s\S]*?)\n```/

type ReplyBody = { conclusions: unknown[]; missing: unknown[]; competitors: string[] }

function readExampleBody(): Record<string, unknown> {
  const path = fileURLToPath(new URL('../analise-api.md', import.meta.url))
  const match = JSON_BLOCK.exec(readFileSync(path, 'utf8'))
  if (!match) throw new Error('analise-api.md sem bloco json de exemplo')
  return JSON.parse(match[1]) as Record<string, unknown>
}

function readCallyBody(): Record<string, unknown> {
  const path = fileURLToPath(new URL(CALLY_ANALYSIS_PATH, import.meta.url))
  return JSON.parse(readFileSync(path, 'utf8')) as Record<string, unknown>
}

async function send(method: string, path: string, body?: unknown) {
  const response = await fetch(`${API_URL}${path}`, {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: body === undefined ? undefined : JSON.stringify(body),
  })
  return { status: response.status, body: (await response.json()) as ReplyBody & { id: string } }
}

describe('example of docs/pesquisa-linkedin/analise-api.md', () => {
  let analysisPath: string

  beforeAll(async () => {
    try {
      await fetch(`${API_URL}/projects`)
    } catch {
      throw new Error(UNREACHABLE_MESSAGE)
    }
    const project = await send('POST', '/projects', {
      name: `Teste análise LinkedIn ${Date.now()}`,
      platform: 'web',
      phase: 'no_customers',
      description: 'Projeto criado pelo teste do exemplo da análise',
    })
    analysisPath = `/projects/${project.body.id}/channels/linkedin/analysis`
  })

  it('is accepted by the API (201), replaces on the second PUT (200) and is read back unchanged', async () => {
    const example = readExampleBody()

    expect((await send('PUT', analysisPath, example)).status).toBe(CREATED)
    expect((await send('PUT', analysisPath, example)).status).toBe(OK)

    const read = await send('GET', analysisPath)
    expect(read.status).toBe(OK)
    expect(read.body.competitors).toEqual(example.competitors)
    expect(read.body.conclusions).toHaveLength((example.conclusions as unknown[]).length)
    expect(read.body.missing).toHaveLength((example.missing as unknown[]).length)
  })

  it('is rejected with 400 when the required opening is missing', async () => {
    const { opening: _removed, ...withoutOpening } = readExampleBody()

    expect((await send('PUT', analysisPath, withoutOpening)).status).toBe(BAD_REQUEST)
  })

  it('accepts the saved Cally analysis (analise.json) and keeps its texts free of markdown backticks', async () => {
    const callyBody = readCallyBody()

    expect((await send('PUT', analysisPath, callyBody)).status).toBe(OK)
    expect(JSON.stringify(callyBody)).not.toContain('`')

    const read = await send('GET', analysisPath)
    expect(read.body.conclusions).toHaveLength((callyBody.conclusions as unknown[]).length)
    expect(read.body.competitors).toEqual(['tl;dv'])
  })
})
