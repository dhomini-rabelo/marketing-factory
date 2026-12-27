import { TiktokChapterId, type TiktokRoundData } from '@/api/models/tiktok-round-data'
import { readTiktokPages } from '@/pages/channel/tiktok/utils/brand-readings'
import { PAGES_SCRIPT_BLOCKS } from '@/pages/channel/tiktok/utils/pages-script-blocks'

export const START_ID = 'entrega'
export const SCRIPT_ID = 'roteiro'
export const INITIAL_RESEARCH_ID = 'inicial'

const SHORT_LABELS: Record<string, string> = {
  'Perfis das marcas': 'Perfis',
  'Buscas da categoria': 'Categoria',
  'Vídeos por dentro': 'Vídeos',
  'Perfis de criadores': 'Criadores',
  'Anúncios do Brasil e dos EUA': 'Anúncios',
  'Temas buscados no Brasil': 'Temas',
  'Anúncios da tl;dv': 'tl;dv',
}

export const BLOCK_SECTIONS = PAGES_SCRIPT_BLOCKS.map((block, index) => ({
  id: `bloco-${index + 1}`,
  label: SHORT_LABELS[block.title] ?? block.title,
  note: `bloco ${index + 1} · ${block.queries.length} ${block.queries.length === 1 ? 'item' : 'itens'}; abra a linha para ver o modelo`,
  block,
}))

export const START_PARTS = [
  { id: START_ID, label: 'Começo' },
  { id: SCRIPT_ID, label: 'Roteiro' },
  ...BLOCK_SECTIONS,
  { id: INITIAL_RESEARCH_ID, label: 'Pesquisa inicial' },
]

export const CHAPTER_PARTS = [
  { id: TiktokChapterId.SUMMARY, label: 'Resumo' },
  { id: TiktokChapterId.MARKET, label: 'Mercado' },
  { id: TiktokChapterId.CUSTOMERS, label: 'Clientes' },
  { id: TiktokChapterId.COMPETITORS, label: 'Concorrentes' },
  { id: TiktokChapterId.CHANNEL, label: 'Canal' },
  { id: TiktokChapterId.CONTENT, label: 'Conteúdo' },
  { id: TiktokChapterId.CREATORS, label: 'Criadores' },
  { id: TiktokChapterId.OPPORTUNITIES, label: 'Oportunidades' },
]

const PAGES_CHAPTER_ORDER = [
  TiktokChapterId.SUMMARY,
  TiktokChapterId.COMPETITORS,
  TiktokChapterId.CREATORS,
  TiktokChapterId.CONTENT,
  TiktokChapterId.CHANNEL,
  TiktokChapterId.CUSTOMERS,
  TiktokChapterId.MARKET,
  TiktokChapterId.OPPORTUNITIES,
]

export function listChapterParts(data: TiktokRoundData) {
  if (readTiktokPages(data) === null) return CHAPTER_PARTS

  return [...CHAPTER_PARTS].sort((first, second) => PAGES_CHAPTER_ORDER.indexOf(first.id) - PAGES_CHAPTER_ORDER.indexOf(second.id))
}
