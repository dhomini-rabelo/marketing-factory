import { sendJson } from './send-json'
import { EXAMPLE_RESEARCHED_AT, MARKET_LOAD_ORDER, readMarketChapter } from './market-research/curated-data'
import { readHomeMarket } from './youtube-research/curated-data'

const DEFAULT_API_URL = 'http://127.0.0.1:7341'
const USAGE = 'Uso: load-market-research.ts <id-do-projeto>'

const [projectId] = process.argv.slice(2)

if (!projectId) {
  throw new Error(USAGE)
}

const apiUrl = process.env.API_URL || DEFAULT_API_URL
const homeMarket = readHomeMarket()

for (const chapterId of MARKET_LOAD_ORDER) {
  await sendJson(apiUrl, 'PUT', `/projects/${projectId}/market-research/chapters/${chapterId}`, {
    researchedAt: EXAMPLE_RESEARCHED_AT,
    homeMarket,
    data: readMarketChapter(chapterId),
  })
}

console.log(`Pesquisa de mercado carregada: ${MARKET_LOAD_ORDER.length} capítulos`)
