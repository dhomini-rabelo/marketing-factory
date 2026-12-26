import { dirname, resolve } from 'node:path'
import { sendJson } from './send-json'
import { buildResearchDocument } from './youtube-research/build-research-document'

const DEFAULT_API_URL = 'http://127.0.0.1:7341'
const USAGE = 'Uso: load-youtube-research.ts <pesquisa.sqlite> <id-do-projeto> [pasta-da-coleta]'

const [databasePath, projectId, collectionDirectory] = process.argv.slice(2)

if (!databasePath || !projectId) {
  throw new Error(USAGE)
}

const apiUrl = process.env.API_URL || DEFAULT_API_URL
const research = buildResearchDocument(databasePath, resolve(collectionDirectory ?? dirname(databasePath)))

await sendJson(apiUrl, 'PUT', `/projects/${projectId}/youtube-research`, research)

const withoutQuote = research.comments.filter((comment) => comment.quote === null).length

console.log(
  `Pesquisa do YouTube carregada: ${research.videos.length} vídeos, ${research.creators.length} criadores, ` +
    `${research.comments.length} comentários (${withoutQuote} sem trecho)`,
)
