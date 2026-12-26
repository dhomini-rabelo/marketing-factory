export type ScriptQuery = {
  number: number
  country: 'Brasil' | 'Estados Unidos' | 'Alemanha'
  where: string
  word: string
  fallbackWord: string | null
  note: string
}

export type ScriptBlock = {
  id: 'A' | 'B' | 'C' | 'D'
  title: string
  open: string
  sheets: string[]
  queries: ScriptQuery[]
}

type Country = ScriptQuery['country']

const BRAZIL: Country = 'Brasil'
const UNITED_STATES: Country = 'Estados Unidos'
const GERMANY: Country = 'Alemanha'

const CREATOR_SEARCH = 'Creator search'
const ADVERTISER = 'anunciante'
const TOP_ADS = 'Top Ads'
const HASHTAGS = 'Hashtags'
const BUSINESS_AREAS = 'áreas de negócios e de tecnologia'

const BRAZIL_PROFILE_COUNT = 8
const PROFILE_COUNT = 12
const FIRST_PROFILE_NUMBER = 5

const PROFILE_NOTE = 'folha CRIADOR e FICHA COMPLETA de um vídeo'
const COMMERCIAL_LIBRARY_NOTE = 'folha CONSULTA e até 3 anúncios na FICHA CURTA'
const TOP_ADS_NOTE = 'folha CONSULTA e 6 anúncios na FICHA COMPLETA'
const HASHTAGS_NOTE = 'folha CONSULTA e até 5 hashtags na folha HASHTAGS'
const SEARCH_INSIGHTS_NOTE = 'folha CONSULTA e folha TEMAS'

const PROFILE_QUERIES: ScriptQuery[] = Array.from({ length: PROFILE_COUNT }, (_, index) => {
  const isFromBrazil = index < BRAZIL_PROFILE_COUNT

  return {
    number: FIRST_PROFILE_NUMBER + index,
    country: isFromBrazil ? BRAZIL : UNITED_STATES,
    where: CREATOR_SEARCH,
    word: isFromBrazil
      ? `perfil ${index + 1} escolhido nas buscas do Brasil`
      : `perfil ${index - BRAZIL_PROFILE_COUNT + 1} escolhido nas buscas do exterior`,
    fallbackWord: null,
    note: PROFILE_NOTE,
  }
})

function toCreatorSearch(number: number, country: Country, word: string, fallbackWord: string, choice: string): ScriptQuery {
  return { number, country, where: CREATOR_SEARCH, word, fallbackWord, note: `folha CONSULTA; escolha ${choice}` }
}

function toCommercialLibraryQuery(number: number, where: string, word: string, fallbackWord: string | null = null): ScriptQuery {
  return { number, country: GERMANY, where, word, fallbackWord, note: COMMERCIAL_LIBRARY_NOTE }
}

function toTopAdsQuery(number: number, country: Country, word: string): ScriptQuery {
  return { number, country, where: TOP_ADS, word, fallbackWord: null, note: TOP_ADS_NOTE }
}

function toHashtagsQuery(number: number, country: Country): ScriptQuery {
  return { number, country, where: HASHTAGS, word: BUSINESS_AREAS, fallbackWord: null, note: HASHTAGS_NOTE }
}

function toSearchInsightsQuery(number: number, word: string): ScriptQuery {
  return {
    number,
    country: BRAZIL,
    where: 'Creator Search Insights',
    word,
    fallbackWord: null,
    note: SEARCH_INSIGHTS_NOTE,
  }
}

export const SCRIPT_BLOCKS: ScriptBlock[] = [
  {
    id: 'A',
    title: 'TikTok One',
    open: 'https://getstarted.tiktok.com/phase3/tiktok-one?lang=en-US, com a conta de anunciante, em Explore creators > Creator search (menu não conferido)',
    sheets: ['CONSULTA', 'CRIADOR', 'FICHA COMPLETA'],
    queries: [
      toCreatorSearch(1, BRAZIL, 'reunião', 'produtividade', '4 criadores'),
      toCreatorSearch(2, BRAZIL, 'ferramentas de IA', 'IA para trabalho', '4 criadores que não estejam na consulta 1'),
      toCreatorSearch(3, UNITED_STATES, 'meeting notes', 'meeting', '2 criadores'),
      toCreatorSearch(4, UNITED_STATES, 'AI productivity tools', 'productivity', '2 criadores que não estejam na consulta 3'),
      ...PROFILE_QUERIES,
    ],
  },
  {
    id: 'B',
    title: 'Biblioteca Comercial',
    open: 'https://library.tiktok.com/ads, país Alemanha, últimos 90 dias se houver o filtro (não conferido)',
    sheets: ['CONSULTA', 'FICHA CURTA'],
    queries: [
      toCommercialLibraryQuery(17, ADVERTISER, 'tl;dv', 'tldv'),
      toCommercialLibraryQuery(18, ADVERTISER, 'Fireflies.ai', 'Fireflies'),
      toCommercialLibraryQuery(19, ADVERTISER, 'Otter.ai', 'Otter'),
      toCommercialLibraryQuery(20, ADVERTISER, 'Fathom'),
      toCommercialLibraryQuery(21, ADVERTISER, 'MeetGeek'),
      toCommercialLibraryQuery(22, ADVERTISER, 'Tactiq'),
      toCommercialLibraryQuery(23, 'palavra-chave', 'meeting notes'),
    ],
  },
  {
    id: 'C',
    title: 'Creative Center',
    open: 'https://ads.tiktok.com/creative/creativeCenter (não conferido), com a sua conta, período de 30 dias se houver o filtro',
    sheets: ['CONSULTA', 'FICHA COMPLETA', 'HASHTAGS'],
    queries: [
      toTopAdsQuery(24, BRAZIL, 'reunião'),
      toTopAdsQuery(25, BRAZIL, 'produtividade'),
      toHashtagsQuery(26, BRAZIL),
      toTopAdsQuery(27, UNITED_STATES, 'meeting'),
      toTopAdsQuery(28, UNITED_STATES, 'productivity'),
      toHashtagsQuery(29, UNITED_STATES),
    ],
  },
  {
    id: 'D',
    title: 'Creator Search Insights',
    open: 'aplicativo do TikTok, logado: busque Creator Search Insights',
    sheets: ['CONSULTA', 'TEMAS'],
    queries: [
      toSearchInsightsQuery(30, 'ata de reunião'),
      toSearchInsightsQuery(31, 'resumo de reunião'),
      toSearchInsightsQuery(32, 'gravar reunião'),
      toSearchInsightsQuery(33, 'transcrever áudio'),
    ],
  },
]

export const SCRIPT_QUERY_COUNT = SCRIPT_BLOCKS.reduce((sum, block) => sum + block.queries.length, 0)
