import { InstagramOpenedBy } from '@domain/competitor-analysis'
import type { InstagramCollectionHttp } from '@infra/http/presenters/instagram-collection-presenter'
import { readClaudePages } from './instagram-reading/read-claude-pages'
import { type SessionBlock, readGrokLinks } from './instagram-reading/read-grok-links'
import { type PostFilesReading, readPostFiles } from './instagram-reading/read-post-files'
import { ApiRefusalError, sendJson } from './send-json'

const USAGE = 'Uso: API_URL=<url> load-instagram-reading.ts <pasta-da-leitura> <id-do-projeto>'
const MISSING_API_URL = `API_URL é obrigatória, sem padrão. ${USAGE}`

type Refusal = { code: string; reason: string }

const [folderPath, projectId] = process.argv.slice(2)

if (!folderPath || !projectId) {
  throw new Error(USAGE)
}

const apiUrl = process.env.API_URL

if (!apiUrl) {
  throw new Error(MISSING_API_URL)
}

const grok = readGrokLinks(folderPath)
const claudeBlock = readClaudePages(folderPath, grok.collectionStartedAt)
const postFiles = readPostFiles(folderPath)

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
const { sent, refused } = await sendPosts(apiUrl, postFiles.posts)
printSummary(sent, refused, {
  ...postFiles,
  unfittedFields: { ...grok.unfittedFields, ...postFiles.unfittedFields },
})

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

async function sendPosts(url: string, posts: PostFilesReading['posts']) {
  const sentCodes: string[] = []
  const refusals: Refusal[] = []

  for (const { code, body } of posts) {
    try {
      await sendJson(url, 'PUT', `${collectionPath}/posts/${code}`, body)
      sentCodes.push(code)
    } catch (error) {
      if (!(error instanceof ApiRefusalError)) {
        throw error
      }

      refusals.push({ code, reason: error.message })
    }
  }

  return { sent: sentCodes, refused: refusals }
}

function printSummary(sentCodes: string[], refusals: Refusal[], reading: PostFilesReading) {
  const describe = ({ code, reason }: Refusal) => `${code}: ${reason}`
  const unfitted = Object.entries(reading.unfittedFields).map(
    ([field, count]) => `${field} (${count})`,
  )

  printList('Posts enviados', sentCodes)
  printList('Posts aguardando leitura', reading.awaiting.map(describe))
  printList('Posts recusados', refusals.map(describe))
  printList('Campos dos arquivos sem lugar na API, não enviados', unfitted)
}

function printList(title: string, items: string[]) {
  console.log([`${title} (${items.length}):`, ...items.map((item) => `- ${item}`)].join('\n'))
}
