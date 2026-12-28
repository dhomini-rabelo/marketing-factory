import { execFile } from 'node:child_process'
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { promisify } from 'node:util'
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest'
import type { DocumentHttp, DocumentListItemHttp } from '@infra/http/presenters/document-presenter'
import type { ProjectHttp } from '@infra/http/presenters/project-presenter'
import { createTestApp, TestApp } from './utils/create-test-app'
import { sendJson } from './utils/http-client'

const run = promisify(execFile)
const REPOSITORY_ROOT = join(__dirname, '..', '..', '..', '..', '..')
const PROMPTS_DIRECTORY = join(REPOSITORY_ROOT, 'docs', 'pesquisa-reddit')
const TSX_BIN = 'packages/infra/http/node_modules/.bin/tsx'
const IMPORTER_ARGUMENTS = [
  '--tsconfig',
  'packages/infra/http/tsconfig.json',
  'packages/infra/http/scripts/load-reddit-research.ts',
]
const EXAMPLE_PATTERN = /^`(Reddit [^`\n]+)`\n+```markdown\n([\s\S]*?)\n```$/gm
const COLLECTION_DESCRIPTION = /^Coleta (completa|parcial) do Reddit: \d+ conversas$/
const PART_NAMES = [
  '01-publico-e-voz',
  '02-escolha-e-troca',
  '03-concorrentes',
  '04-temas-e-formatos',
  '05-comunidades',
  '06-anuncios',
  '07-criadores',
  '08-tendencias-e-brasil',
]

function readPrompt(fileName: string): string {
  return readFileSync(join(PROMPTS_DIRECTORY, fileName), 'utf8')
}

function readExamples(fileName: string) {
  return [...readPrompt(fileName).matchAll(EXAMPLE_PATTERN)].map(([, title, body]) => ({
    title,
    description: body.split('\n', 1)[0].replace(/^# /, ''),
    body,
  }))
}

describe('Reddit research prompt examples', () => {
  let app: TestApp
  let projectId: string

  beforeAll(async () => {
    app = await createTestApp()
  })

  afterAll(async () => {
    await app.dispose()
  })

  beforeEach(async () => {
    app.database.exec('DELETE FROM documents; DELETE FROM projects')

    const project = await sendJson<ProjectHttp>({
      baseUrl: app.baseUrl,
      method: 'POST',
      path: '/projects',
      body: { name: 'Ateliê', platform: 'web', phase: 'no_customers', description: 'Projeto de teste' },
    })
    projectId = project.body.id
  })

  it('saves the collection example through the document route, and saves it again', async () => {
    const examples = readExamples('prompt-coleta.md')

    expect(examples).toHaveLength(1)
    expect(examples[0].description).toMatch(COLLECTION_DESCRIPTION)

    const save = () =>
      sendJson<DocumentHttp>({
        baseUrl: app.baseUrl,
        method: 'PUT',
        path: `/projects/${projectId}/documents`,
        body: examples[0],
      })
    const created = await save()
    const replaced = await save()

    expect(created.status).toBe(201)
    expect(created.body.slug).toBe('reddit-apendice-coleta')
    expect(replaced.status).toBe(200)
  })

  it('loads the analysis examples with the importer command of the prompt', async () => {
    const examples = readExamples('prompt-analise.md')
    const folderPath = mkdtempSync(join(tmpdir(), 'reddit-prompt-'))

    expect(examples).toHaveLength(9)

    try {
      for (const { title, body } of examples) {
        writeFileSync(join(folderPath, `${title.replace('Reddit ', '')}.md`), body)
      }

      await run(TSX_BIN, [...IMPORTER_ARGUMENTS, folderPath, projectId], {
        cwd: REPOSITORY_ROOT,
        env: { ...process.env, API_URL: app.baseUrl },
      })

      const list = await sendJson<{ documents: DocumentListItemHttp[] }>({
        baseUrl: app.baseUrl,
        method: 'GET',
        path: `/projects/${projectId}/documents`,
      })

      expect(list.body.documents.map((item) => item.slug).sort()).toEqual(
        [...PART_NAMES, 'relatorio'].map((name) => `reddit-${name}`),
      )
    } finally {
      rmSync(folderPath, { recursive: true, force: true })
    }
  })

  it('names the eight parts and gives the importer command with the API address and the tsconfig', () => {
    const analysis = readPrompt('prompt-analise.md')

    for (const name of PART_NAMES) {
      expect(analysis).toContain(`\`${name}.md\``)
    }

    expect(analysis).not.toContain('{executor}')
    expect(analysis).toContain(
      `\nAPI_URL="{{API_URL}}" ${TSX_BIN} ${IMPORTER_ARGUMENTS.join(' ')} "$PWD/docs/pesquisa-reddit/coletas/{{PROJECT_ID}}/analise" {{PROJECT_ID}}\n`,
    )
  })
})
