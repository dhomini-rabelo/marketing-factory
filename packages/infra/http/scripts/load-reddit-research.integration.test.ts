import { execFile } from 'node:child_process'
import { appendFileSync, cpSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { promisify } from 'node:util'
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it } from 'vitest'
import {
  DOCUMENT_BODY_MAX_LENGTH,
  DOCUMENT_DESCRIPTION_MAX_LENGTH,
  DOCUMENT_TITLE_MAX_LENGTH,
} from '@domain/projects'
import type { DocumentHttp, DocumentListItemHttp } from '@infra/http/presenters/document-presenter'
import type { ProjectHttp } from '@infra/http/presenters/project-presenter'
import { createTestApp, TestApp } from '@infra/http/__tests__/utils/create-test-app'
import { sendJson } from '@infra/http/__tests__/utils/http-client'

const run = promisify(execFile)
const PACKAGE_ROOT = join(__dirname, '..')
const TSX_BIN = join(PACKAGE_ROOT, 'node_modules', '.bin', 'tsx')
const FIXTURES_FOLDER = join(__dirname, 'fixtures', 'reddit')

const EXPECTED_DOCUMENTS = [
  { file: '01-publico.md', slug: 'reddit-01-publico', description: 'Quem conserta e como reclama' },
  {
    file: '02-concorrentes.md',
    slug: 'reddit-02-concorrentes',
    description: 'O que as agendas prometem e o que se percebe',
  },
  { file: 'apendice-fontes.md', slug: 'reddit-apendice-fontes', description: 'Apêndice: fontes e trechos lidos' },
  { file: 'apendice-precos.md', slug: 'reddit-apendice-precos', description: 'Apêndice: preços vistos nas páginas' },
  {
    file: 'relatorio.md',
    slug: 'reddit-relatorio',
    description: 'Agendas para oficinas de bicicleta: o que descobrimos',
  },
]

describe('load-reddit-research script', () => {
  let app: TestApp
  let projectId: string
  let folderPath: string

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
      body: { name: 'Oficina', platform: 'web', phase: 'no_customers', description: 'Projeto de teste' },
    })
    projectId = project.body.id
    folderPath = mkdtempSync(join(tmpdir(), 'reddit-research-'))
    cpSync(FIXTURES_FOLDER, folderPath, { recursive: true })
  })

  afterEach(() => {
    rmSync(folderPath, { recursive: true, force: true })
  })

  function runLoad(args = [folderPath, projectId]) {
    return run(TSX_BIN, ['scripts/load-reddit-research.ts', ...args], {
      cwd: PACKAGE_ROOT,
      env: { ...process.env, API_URL: app.baseUrl },
    })
  }

  async function listDocuments() {
    const response = await sendJson<{ documents: DocumentListItemHttp[] }>({
      baseUrl: app.baseUrl,
      method: 'GET',
      path: `/projects/${projectId}/documents`,
    })

    return response.body.documents.sort((first, second) => first.slug.localeCompare(second.slug))
  }

  async function getDocument(slug: string) {
    const response = await sendJson<DocumentHttp>({
      baseUrl: app.baseUrl,
      method: 'GET',
      path: `/projects/${projectId}/documents/${slug}`,
    })

    return response.body
  }

  function readFixture(fileName: string) {
    return readFileSync(join(folderPath, fileName), 'utf8')
  }

  function writeResearchFile(fileName: string, content: string) {
    writeFileSync(join(folderPath, fileName), content)
  }

  async function expectRejectedBeforeSending(message: string) {
    await expect(runLoad()).rejects.toMatchObject({ stderr: expect.stringContaining(message) })
    expect(await listDocuments()).toEqual([])
  }

  it('stores every research file with its slug, title and description', async () => {
    const { stdout } = await runLoad()

    const documents = await listDocuments()
    expect(documents.map(({ slug, title, description }) => ({ slug, title, description }))).toEqual(
      EXPECTED_DOCUMENTS.map(({ file, slug, description }) => ({
        slug,
        title: `Reddit ${file.replace('.md', '')}`,
        description,
      })),
    )
    expect(stdout).toContain('5 documentos')
  })

  it('stores each body exactly as the file', async () => {
    await runLoad()

    for (const expected of EXPECTED_DOCUMENTS) {
      const document = await getDocument(expected.slug)
      expect(document.body).toBe(readFixture(expected.file))
    }
  })

  it('updates the body on a second run without duplicating documents', async () => {
    await runLoad()
    appendFileSync(join(folderPath, '01-publico.md'), '\nUma linha nova.\n')

    await runLoad()

    expect(await listDocuments()).toHaveLength(EXPECTED_DOCUMENTS.length)
    const document = await getDocument('reddit-01-publico')
    expect(document.body).toBe(readFixture('01-publico.md'))
  })

  it('ignores files that are not part of the research', async () => {
    writeResearchFile('prototipo.html', '<h1>Protótipo</h1>')
    writeResearchFile('anotacoes.md', '# Anotações')

    await runLoad()

    expect(await listDocuments()).toHaveLength(EXPECTED_DOCUMENTS.length)
  })

  it('cuts a heading longer than the description limit', async () => {
    const heading = 'a'.repeat(DOCUMENT_DESCRIPTION_MAX_LENGTH + 20)
    writeResearchFile('apendice-precos.md', `# ${heading}\n`)

    await runLoad()

    const document = await getDocument('reddit-apendice-precos')
    expect(document.description).toBe('a'.repeat(DOCUMENT_DESCRIPTION_MAX_LENGTH))
  })

  it('refuses a folder without the report before sending anything', async () => {
    rmSync(join(folderPath, 'relatorio.md'))

    await expectRejectedBeforeSending('não tem relatorio.md')
  })

  it('refuses a folder without any part before sending anything', async () => {
    rmSync(join(folderPath, '01-publico.md'))
    rmSync(join(folderPath, '02-concorrentes.md'))

    await expectRejectedBeforeSending('não tem nenhuma parte')
  })

  it('refuses a file without a heading before sending anything', async () => {
    writeResearchFile('relatorio.md', 'Sem título na primeira linha.\n')

    await expectRejectedBeforeSending('relatorio.md precisa começar com')
  })

  it('refuses a body above the limit before sending anything', async () => {
    writeResearchFile('relatorio.md', `# Grande\n${'a'.repeat(DOCUMENT_BODY_MAX_LENGTH)}`)

    await expectRejectedBeforeSending(`relatorio.md passa de ${DOCUMENT_BODY_MAX_LENGTH} caracteres`)
  })

  it('refuses a file name that makes the title too long before sending anything', async () => {
    writeResearchFile(`apendice-${'a'.repeat(DOCUMENT_TITLE_MAX_LENGTH)}.md`, '# Nome longo\n')

    await expectRejectedBeforeSending(`acima de ${DOCUMENT_TITLE_MAX_LENGTH} caracteres`)
  })

  it('shows the usage when the project id is missing', async () => {
    await expect(runLoad([folderPath])).rejects.toMatchObject({ stderr: expect.stringContaining('Uso:') })
  })

  it('fails with the API answer when the project does not exist', async () => {
    await expect(runLoad([folderPath, 'unknown'])).rejects.toMatchObject({
      stderr: expect.stringContaining('respondeu 404'),
    })
  })
})
