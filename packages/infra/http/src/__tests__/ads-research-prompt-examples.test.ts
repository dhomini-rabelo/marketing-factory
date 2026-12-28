import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest'
import type { ErrorBody } from '@infra/http/middlewares/error-handler'
import type { ChannelAnalysisHttp } from '@infra/http/presenters/channel-analysis-presenter'
import type { DocumentHttp } from '@infra/http/presenters/document-presenter'
import type { ProjectHttp } from '@infra/http/presenters/project-presenter'
import { createTestApp, TestApp } from './utils/create-test-app'
import { sendJson } from './utils/http-client'

const PROMPTS_DIRECTORY = join(__dirname, '..', '..', '..', '..', '..', 'docs', 'pesquisa-anuncios')
const MARKDOWN_EXAMPLE_PATTERN = /^```markdown\n([\s\S]*?)\n```$/gm
const JSON_EXAMPLE_PATTERN = /^```json\n([\s\S]*?)\n```$/gm
const COLLECTION_DESCRIPTION = /^Coleta (?:completa|parcial) de Anúncios: (\d+) anúncios$/
const AD_HEADING = /^### A\d+ /gm
const AD_FIELDS = [
  'Biblioteca',
  'Link',
  'Texto',
  'Formato',
  'Início da veiculação',
  'Última exibição',
  'Chamada',
  'Destino',
  'Ferramenta',
]
const COVERAGE_HEADER = '| Concorrente | Biblioteca | Modo | Situação | Anúncios | Link | Observação |'

type ExampleFinding = {
  competitor: string
  kind: string
  url: string | null
  excerpt: string | null
  tool: string | null
}
type ExampleAnalysis = { rationale: string; findings: ExampleFinding[] }

function readPrompt(fileName: string): string {
  return readFileSync(join(PROMPTS_DIRECTORY, fileName), 'utf8')
}

function readBlocks(fileName: string, pattern: RegExp): string[] {
  return [...readPrompt(fileName).matchAll(pattern)].map((match) => match[1])
}

function readCollectionExample(): string {
  const examples = readBlocks('prompt-coleta.md', MARKDOWN_EXAMPLE_PATTERN)
  expect(examples).toHaveLength(1)

  return examples[0]
}

function readCollectionAds() {
  const [, ...blocks] = readCollectionExample().split(/^### A\d+ · /m)

  return blocks.map((block) => {
    const fields = [...block.split('\n## ')[0].matchAll(/^- ([^:\n]+): (.+)$/gm)]

    return {
      competitor: block.split('\n', 1)[0],
      labels: fields.map((field) => field[1]),
      values: Object.fromEntries(fields.map((field) => [field[1], field[2]])),
    }
  })
}

function readAnalysisExample(): ExampleAnalysis {
  const examples = readBlocks('prompt-analise.md', JSON_EXAMPLE_PATTERN)
  expect(examples).toHaveLength(1)

  return JSON.parse(examples[0]) as ExampleAnalysis
}

describe('Ads research prompt examples', () => {
  let app: TestApp
  let projectId: string

  beforeAll(async () => {
    app = await createTestApp()
  })

  afterAll(async () => {
    await app.dispose()
  })

  beforeEach(async () => {
    const project = await sendJson<ProjectHttp>({
      baseUrl: app.baseUrl,
      method: 'POST',
      path: '/projects',
      body: { name: 'Ateliê', platform: 'web', phase: 'no_customers', description: 'Projeto de teste' },
    })
    projectId = project.body.id
  })

  function saveAnalysis(body: unknown) {
    return sendJson<ChannelAnalysisHttp & ErrorBody>({
      baseUrl: app.baseUrl,
      method: 'PUT',
      path: `/projects/${projectId}/channels/ads`,
      body,
    })
  }

  it('has one collection example announced by the document title, and no other data fence', () => {
    expect(readPrompt('prompt-coleta.md')).toMatch(/`Anúncios coleta`[^\n]*\n+```markdown\n/)
    expect(readBlocks('prompt-coleta.md', JSON_EXAMPLE_PATTERN)).toHaveLength(0)
    expect(readBlocks('prompt-analise.md', MARKDOWN_EXAMPLE_PATTERN)).toHaveLength(0)
  })

  it('saves the collection example through the document route, and saves it again', async () => {
    const body = readCollectionExample()
    const description = body.split('\n', 1)[0].replace(/^# /, '')

    expect(description.match(COLLECTION_DESCRIPTION)?.[1]).toBe(String(body.match(AD_HEADING)?.length))

    const save = () =>
      sendJson<DocumentHttp>({
        baseUrl: app.baseUrl,
        method: 'PUT',
        path: `/projects/${projectId}/documents`,
        body: { title: 'Anúncios coleta', description, body },
      })
    const created = await save()
    const replaced = await save()

    expect(created.status).toBe(201)
    expect(created.body.slug).toBe('anuncios-coleta')
    expect(replaced.status).toBe(200)
  })

  it('saves the analysis example through the channel route, unchanged', async () => {
    const example = readAnalysisExample()

    const saved = await saveAnalysis(example)
    const read = await sendJson<ChannelAnalysisHttp>({
      baseUrl: app.baseUrl,
      method: 'GET',
      path: `/projects/${projectId}/channels/ads`,
    })

    expect(saved.status).toBe(201)
    expect(read.body.rationale).toBe(example.rationale)
    expect(read.body.findings).toEqual(example.findings)
  })

  it('writes every ad of the collection example with the nine fields, in order', () => {
    expect(readCollectionExample()).toContain(COVERAGE_HEADER)

    for (const { labels } of readCollectionAds()) {
      expect(labels).toEqual(AD_FIELDS)
    }
  })

  it('takes the link, the excerpt and the tool of every fact from one ad of the same competitor', () => {
    const ads = readCollectionAds()
    const { findings } = readAnalysisExample()
    const facts = findings.filter((finding) => finding.kind === 'fact')

    expect(facts.length).toBeGreaterThan(0)
    expect(findings.some((finding) => finding.kind === 'hypothesis')).toBe(true)

    for (const { competitor, url, excerpt, tool } of facts) {
      const source = ads.find((ad) => ad.competitor === competitor && ad.values.Link === url)

      expect(excerpt).toBeTruthy()
      expect(source?.values.Texto).toContain(excerpt)
      expect(source?.values.Ferramenta).toBe(tool)
    }
  })

  it('refuses the analysis example when a fact loses its excerpt', async () => {
    const example = readAnalysisExample()
    const factIndex = example.findings.findIndex((finding) => finding.kind === 'fact')
    const findings = example.findings.map((finding, index) =>
      index === factIndex ? { ...finding, excerpt: null } : finding,
    )

    const result = await saveAnalysis({ ...example, findings })

    expect(result.status).toBe(400)
    expect(result.body.error.fields?.map((field) => field.field)).toEqual([`findings[${factIndex}].excerpt`])
  })
})
