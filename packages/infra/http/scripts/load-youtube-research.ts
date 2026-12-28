import { dirname, resolve } from 'node:path'
import { sendJson } from './send-json'
import { sendMaterials } from './send-materials'
import { buildResearchDocument } from './youtube-research/build-research-document'
import {
  COMMENTS_WITHOUT_QUOTE_FILE,
  hasCommentsWithoutQuote,
  readCommentsWithoutQuote,
} from './youtube-research/curated-data'
import { readMaterial } from './youtube-research/read-material'
import { ResearchSource } from './youtube-research/research-source'

const DEFAULT_API_URL = 'http://127.0.0.1:7341'
const USAGE = 'Uso: load-youtube-research.ts <pesquisa.sqlite> <id-do-projeto> [pasta-da-coleta]'

const [databasePath, projectId, collectionDirectory] = process.argv.slice(2)

if (!databasePath || !projectId) {
  throw new Error(USAGE)
}

const apiUrl = process.env.API_URL || DEFAULT_API_URL
const directory = resolve(collectionDirectory ?? dirname(databasePath))
const research = buildResearchDocument(databasePath, directory)

await sendJson(apiUrl, 'PUT', `/projects/${projectId}/youtube-research`, research)

const source = new ResearchSource(databasePath)
const material = readMaterial(source, research, readCommentsWithoutQuote(directory))

source.close()
await sendMaterials({ apiUrl, projectId, research: 'youtube', items: material.items })

const withoutQuote = research.comments.filter((comment) => comment.quote === null).length

console.log(
  `Pesquisa do YouTube carregada: ${research.videos.length} vídeos, ${research.creators.length} criadores, ` +
    `${research.comments.length} comentários (${withoutQuote} sem trecho)`,
)
console.log(
  `Material guardado: ${material.items.length} itens; ` +
    `${material.withheldComments} comentários retidos por citarem ou identificarem uma pessoa; ` +
    `${material.withheldCopies} textos da classificação retidos por copiarem um comentário retido`,
)

if (!hasCommentsWithoutQuote(directory)) {
  console.log(
    `Aviso: ${COMMENTS_WITHOUT_QUOTE_FILE} não encontrado em ${directory}; ` +
      'só foram retidos os comentários com nome depois de @',
  )
}
