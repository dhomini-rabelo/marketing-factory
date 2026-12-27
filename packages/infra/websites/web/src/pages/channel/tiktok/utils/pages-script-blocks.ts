import {
  ADVERTISER,
  BRAZIL,
  COMMERCIAL_LIBRARY_OPEN,
  CREATIVE_CENTER_OPEN,
  SEARCH_INSIGHTS_OPEN,
  toCommercialLibraryQuery,
  toSearchInsightsQuery,
  toTopAdsQuery,
  UNITED_STATES,
  type ScriptBlock,
  type ScriptQuery,
} from '@/pages/channel/tiktok/utils/script-blocks'

const BROWSER_OPEN = 'tiktok.com no seu navegador, com a sua conta'
const CLAUDE_LIST_LINK = 'link da lista do Claude'
const VIDEO_COUNT = 12
const CREATOR_COUNT = 8

const PROFILE_SCROLL = 'role até o último vídeo ter mais de 90 dias (abra-o em outra aba para ver a data) ou até o fim do perfil, sem contar os fixados'
const SEARCH_SCROLL = 'role até parar de carregar, no máximo 10 vezes'
const VIDEO_SCROLL = 'abra os comentários, sem rolar tudo'

const BRAND_PROFILES = [
  { address: 'https://www.tiktok.com/@tldv.io', word: 'tl;dv', slug: 'tldv' },
  { address: 'https://www.tiktok.com/@firefliesai', word: 'Fireflies.ai (conta não confirmada)', slug: 'fireflies' },
  { address: 'https://www.tiktok.com/@otter.ai', word: 'Otter.ai (conta não confirmada)', slug: 'otter' },
  {
    address: 'https://www.tiktok.com/search/user?q=Fathom%20AI',
    word: 'Fathom (conta não encontrada: procure e abra o perfil da ferramenta de reunião)',
    slug: 'fathom',
  },
  { address: 'https://www.tiktok.com/@meetgeek.ai', word: 'MeetGeek', slug: 'meetgeek' },
  { address: 'https://www.tiktok.com/@tactiqhq', word: 'Tactiq', slug: 'tactiq' },
]

const BRAND_SEARCHES = [
  { term: 'tldv', slug: 'tldv' },
  { term: 'Fireflies.ai', slug: 'fireflies' },
  { term: 'Otter.ai', slug: 'otter' },
  { term: 'Fathom AI', slug: 'fathom' },
  { term: 'MeetGeek', slug: 'meetgeek' },
  { term: 'Tactiq', slug: 'tactiq' },
].flatMap(({ term, slug }) => [
  { term, slug },
  { term: `${term} reunião`, slug: `${slug}-reuniao` },
])

const CATEGORY_TERMS = [
  'ata de reunião',
  'resumir reunião com IA',
  'transcrever reunião',
  'anotar reunião automaticamente',
  'AI meeting notes',
  'meeting transcription',
]

function toFileName(number: number, slug: string): string {
  return `item-${String(number).padStart(2, '0')}-${slug}.html`
}

function toPageItem(number: number, where: string, word: string, note: string): ScriptQuery {
  return { number, country: '—', where, word, fallbackWord: null, note }
}

function toSearchItem(number: number, term: string, slug: string): ScriptQuery {
  const address = `https://www.tiktok.com/search/video?q=${encodeURIComponent(term)}`

  return toPageItem(number, address, term, `${SEARCH_SCROLL}; salve como ${toFileName(number, slug)}`)
}

function toProfileItem(number: number, address: string, word: string, slug: string): ScriptQuery {
  return toPageItem(number, address, word, `${PROFILE_SCROLL}; salve como ${toFileName(number, slug)}`)
}

const BRAND_PROFILE_ITEMS = BRAND_PROFILES.map(({ address, word, slug }, index) =>
  toProfileItem(index + 1, address, word, `perfil-${slug}`),
)

const BRAND_SEARCH_ITEMS = BRAND_SEARCHES.map(({ term, slug }, index) => toSearchItem(index + 7, term, `busca-${slug}`))

const CATEGORY_ITEMS = CATEGORY_TERMS.map((term, index) => toSearchItem(index + 19, term, 'categoria'))

const VIDEO_ITEMS = Array.from({ length: VIDEO_COUNT }, (_, index) => {
  const number = index + 25
  const note = `${VIDEO_SCROLL}; salve como ${toFileName(number, 'video')} e preencha a folha VÍDEO POR DENTRO`

  return toPageItem(number, CLAUDE_LIST_LINK, `vídeo ${index + 1}`, note)
})

const CREATOR_ITEMS = Array.from({ length: CREATOR_COUNT }, (_, index) =>
  toProfileItem(index + 37, CLAUDE_LIST_LINK, `criador ${index + 1}`, 'criador'),
)

export const PAGES_SCRIPT_BLOCKS: ScriptBlock[] = [
  {
    id: 'A',
    title: 'Perfis das marcas',
    open: BROWSER_OPEN,
    sheets: ['PÁGINA'],
    noteLabel: 'O que salvar',
    queries: BRAND_PROFILE_ITEMS,
  },
  {
    id: 'B',
    title: 'Buscas de marca',
    open: BROWSER_OPEN,
    sheets: ['PÁGINA'],
    noteLabel: 'O que salvar',
    queries: BRAND_SEARCH_ITEMS,
  },
  {
    id: 'C',
    title: 'Buscas da categoria',
    open: BROWSER_OPEN,
    sheets: ['PÁGINA'],
    noteLabel: 'O que salvar',
    queries: CATEGORY_ITEMS,
  },
  {
    id: 'D',
    title: 'Vídeos por dentro',
    open: BROWSER_OPEN,
    sheets: ['PÁGINA', 'VÍDEO POR DENTRO'],
    noteLabel: 'O que salvar',
    queries: VIDEO_ITEMS,
  },
  {
    id: 'E',
    title: 'Perfis de criadores',
    open: BROWSER_OPEN,
    sheets: ['PÁGINA'],
    noteLabel: 'O que salvar',
    queries: CREATOR_ITEMS,
  },
  {
    id: 'F',
    title: 'Anúncios do Brasil e dos EUA',
    open: CREATIVE_CENTER_OPEN,
    sheets: ['CONSULTA', 'FICHA COMPLETA'],
    noteLabel: 'O que anotar',
    queries: [toTopAdsQuery(45, BRAZIL, 'reunião'), toTopAdsQuery(46, UNITED_STATES, 'meeting')],
  },
  {
    id: 'G',
    title: 'Temas buscados no Brasil',
    open: SEARCH_INSIGHTS_OPEN,
    sheets: ['CONSULTA', 'TEMAS'],
    noteLabel: 'O que anotar',
    queries: [
      toSearchInsightsQuery(47, 'ata de reunião'),
      toSearchInsightsQuery(48, 'resumo de reunião'),
      toSearchInsightsQuery(49, 'gravar reunião'),
      toSearchInsightsQuery(50, 'transcrever áudio'),
    ],
  },
  {
    id: 'H',
    title: 'Anúncios da tl;dv',
    open: COMMERCIAL_LIBRARY_OPEN,
    sheets: ['CONSULTA', 'FICHA CURTA'],
    noteLabel: 'O que anotar',
    queries: [toCommercialLibraryQuery(51, ADVERTISER, 'tl;dv', 'tldv')],
  },
]
