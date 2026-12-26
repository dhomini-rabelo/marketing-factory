import { readResearchDocuments } from './reddit-research/read-research-documents'
import { sendJson } from './send-json'

const DEFAULT_API_URL = 'http://127.0.0.1:7341'
const USAGE = 'Uso: load-reddit-research.ts <pasta-da-pesquisa> <id-do-projeto>'

const [folderPath, projectId] = process.argv.slice(2)

if (!folderPath || !projectId) {
  throw new Error(USAGE)
}

const apiUrl = process.env.API_URL || DEFAULT_API_URL
const documents = readResearchDocuments(folderPath)

for (const document of documents) {
  await sendJson(apiUrl, 'PUT', `/projects/${projectId}/documents`, document)
}

console.log(`Pesquisa do Reddit gravada: ${documents.length} documentos`)
