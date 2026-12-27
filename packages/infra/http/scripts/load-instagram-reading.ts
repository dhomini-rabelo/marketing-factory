import { InstagramOpenedBy } from '@domain/competitor-analysis'
import { HttpStatus } from '@modules/utils'
import type { InstagramCollectionHttp } from '@infra/http/presenters/instagram-collection-presenter'
import { type AnswerEntry, readAnswers } from './instagram-reading/read-answers'
import { markPageFacts, readBrands } from './instagram-reading/read-brands'
import { readClaudePages } from './instagram-reading/read-claude-pages'
import { readCreators } from './instagram-reading/read-creators'
import { readExternalPages } from './instagram-reading/read-external-pages'
import { type SessionBlock, readGrokLinks } from './instagram-reading/read-grok-links'
import { type PostFilesReading, readPostFiles } from './instagram-reading/read-post-files'
import { readSummary } from './instagram-reading/read-summary'
import { ApiRefusalError, deliverJson, sendJson } from './send-json'

const USAGE = 'Uso: API_URL=<url> load-instagram-reading.ts <pasta-da-leitura> <id-do-projeto>'
const MISSING_API_URL = `API_URL é obrigatória, sem padrão. ${USAGE}`

const CREATOR_REPORT = {
  title: 'Criadores',
  created: 'criados',
  completed: 'completados',
  refused: 'Criadores recusados',
}
const EXTERNAL_PAGE_REPORT = {
  title: 'Páginas de fora',
  created: 'criadas',
  completed: 'completadas',
  refused: 'Páginas de fora recusadas',
}

type Delivery = { key: string; path: string; body: unknown }

type Refusal = { key: string; reason: string }

type DeliveryResults = { sent: { key: string; wasCreated: boolean }[]; refused: Refusal[] }

const [folderPath, projectId] = process.argv.slice(2)

if (!folderPath || !projectId) {
  throw new Error(USAGE)
}

const apiUrl = process.env.API_URL

if (!apiUrl) {
  throw new Error(MISSING_API_URL)
}

const grok = readGrokLinks(folderPath)
const brands = readBrands(folderPath)
const claudeBlock = readClaudePages(folderPath, grok.collectionStartedAt, brands?.profiles ?? [])
const postFiles = readPostFiles(folderPath)
const creators = readCreators(folderPath)
const externalPages = markPageFacts(readExternalPages(folderPath), brands?.facts ?? {})
const answers = readAnswers(folderPath)
const summary = readSummary(folderPath)

const collectionPath = await openCollection(apiUrl, grok.collectionStartedAt)
await sendSession(apiUrl, grok.block)
console.log(
  `Registros do Grok: ${grok.declaredRecordCount ?? 'nenhum total'} declarados, ${grok.recordCount} enviados`,
)
console.log(
  `Vídeos abertos juntados ao link: ${grok.joinedVideoCount}; itens em notMeasured: ${grok.notMeasuredCount}`,
)
await sendSession(apiUrl, claudeBlock)
console.log(`Páginas abertas pelo Claude: ${claudeBlock.pages?.length ?? 0}`)

if (brands) {
  console.log(`Perfis de marca enviados: ${brands.profiles.length}`)
}

const postResults = await sendPosts(apiUrl, postFiles.posts)
printSummary(postResults, {
  ...postFiles,
  unfittedFields: { ...grok.unfittedFields, ...postFiles.unfittedFields },
})

if (creators) {
  const results = await sendCreators(apiUrl, creators)
  printDeliveryReport(CREATOR_REPORT, results)
}

if (externalPages) {
  const results = await sendExternalPages(apiUrl, externalPages)
  printDeliveryReport(EXTERNAL_PAGE_REPORT, results)
}

if (brands) {
  const { sent, refused } = await sendPosts(apiUrl, brands.mentions)
  printList('Posts com marca citada enviados', sent.map(readKey))
  printList('Posts com marca citada recusados', refused.map(describe))
}

if (answers) {
  await sendAnswers(apiUrl, answers)
}

if (summary) {
  await sendSummary(apiUrl, summary)
}

async function openCollection(url: string, startedAt: string): Promise<string> {
  const collectionsPath = `/projects/${projectId}/channels/instagram/collections`
  const collection = await sendJson<InstagramCollectionHttp>(url, 'POST', collectionsPath, {
    startedAt,
    openedBy: InstagramOpenedBy.GROK_LOGIN_READING,
  })
  console.log(`Coleta de ${startedAt}: ${collection.id}`)

  return `${collectionsPath}/${collection.id}`
}

async function sendSession(url: string, block: SessionBlock) {
  const path = `${collectionPath}/steps/${block.step}/sessions/${block.session}`

  await sendJson(url, 'PUT', path, block)
}

function sendPosts(url: string, posts: PostFilesReading['posts']) {
  const deliveries = posts.map(({ code, body }) => ({ key: code, path: `posts/${code}`, body }))

  return sendEach(url, deliveries)
}

function sendCreators(url: string, entries: NonNullable<ReturnType<typeof readCreators>>) {
  const deliveries = entries.map(({ handle, body }) => ({
    key: handle,
    path: `creators/${encodeURIComponent(handle)}`,
    body,
  }))

  return sendEach(url, deliveries)
}

function sendExternalPages(url: string, pages: NonNullable<ReturnType<typeof readExternalPages>>) {
  const deliveries = pages.map((body) => ({ key: body.url, path: 'external-pages', body }))

  return sendEach(url, deliveries)
}

async function sendAnswers(url: string, entries: AnswerEntry[]) {
  const path = `${collectionPath}/answers`
  const { answers: stored } = await sendJson<{ answers: { questionId: string }[] }>(
    url,
    'GET',
    path,
    undefined,
  )
  const storedIds = new Set(stored.map(({ questionId }) => questionId))
  const isStored = ({ questionId }: AnswerEntry) => storedIds.has(questionId)
  const deliveries = entries
    .filter((entry) => !isStored(entry))
    .map(({ questionId, body }) => ({ key: questionId, path: `answers/${questionId}`, body }))

  const { sent, refused } = await sendEach(url, deliveries)

  printList('Respostas enviadas', sent.map(readKey))
  printList(
    'Respostas que já estavam no app, não trocadas',
    entries.filter(isStored).map(({ questionId }) => questionId),
  )
  printList('Respostas recusadas', refused.map(describe))
}

async function sendSummary(url: string, body: NonNullable<ReturnType<typeof readSummary>>) {
  const path = `${collectionPath}/summary`
  const { summary: stored } = await sendJson<{ summary: unknown }>(url, 'GET', path, undefined)

  if (stored) {
    console.log('Resumo: já estava no app, não trocado')
    return
  }

  const { refused } = await sendEach(url, [{ key: 'resumo', path: 'summary', body }])
  const [refusal] = refused

  console.log(refusal ? `Resumo recusado: ${refusal.reason}` : 'Resumo: enviado')
}

async function sendEach(url: string, deliveries: Delivery[]): Promise<DeliveryResults> {
  const results: DeliveryResults = { sent: [], refused: [] }

  for (const { key, path, body } of deliveries) {
    try {
      const { status } = await deliverJson(url, 'PUT', `${collectionPath}/${path}`, body)
      results.sent.push({ key, wasCreated: status === HttpStatus.CREATED })
    } catch (error) {
      if (!(error instanceof ApiRefusalError)) {
        throw error
      }

      results.refused.push({ key, reason: error.message })
    }
  }

  return results
}

function printSummary({ sent, refused }: DeliveryResults, reading: PostFilesReading) {
  const unfitted = Object.entries(reading.unfittedFields).map(
    ([field, count]) => `${field} (${count})`,
  )
  const awaiting = reading.awaiting.map(({ code, reason }) => ({ key: code, reason }))

  const sentCodes = sent.map(readKey)

  printList('Posts enviados', sentCodes)
  printList('Posts aguardando leitura', awaiting.map(describe))
  printList('Posts recusados', refused.map(describe))
  printList('Campos dos arquivos sem lugar na API, não enviados', unfitted)
}

function printDeliveryReport(labels: typeof CREATOR_REPORT, { sent, refused }: DeliveryResults) {
  const createdCount = sent.filter(({ wasCreated }) => wasCreated).length
  const completedCount = sent.length - createdCount

  console.log(
    `${labels.title}: ${createdCount} ${labels.created}, ${completedCount} ${labels.completed}`,
  )
  printList(labels.refused, refused.map(describe))
}

function readKey({ key }: { key: string }) {
  return key
}

function describe({ key, reason }: Refusal) {
  return `${key}: ${reason}`
}

function printList(title: string, items: string[]) {
  console.log([`${title} (${items.length}):`, ...items.map((item) => `- ${item}`)].join('\n'))
}
