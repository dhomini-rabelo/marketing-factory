import { TiktokChapterId, type TiktokRoundData } from '@/api/models/tiktok-round-data'
import { readTiktokPages } from '@/pages/channel/tiktok/utils/brand-readings'

export const SCRIPT_ID = 'roteiro'
export const INITIAL_RESEARCH_ID = 'inicial'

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
