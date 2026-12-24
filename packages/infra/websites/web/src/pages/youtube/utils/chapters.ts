import type { YoutubeResearch } from '@/api/models/youtube-research'
import type { ChapterId, YoutubeResearchChapters } from '@/api/models/youtube-research-chapters'

export type StudyResearch = YoutubeResearch & { chapters: YoutubeResearchChapters }

export type ChapterPartLink = { id: string; label: string }

export const CHAPTERS: Record<ChapterId, { anchor: string; label: string }> = {
  summary: { anchor: 'resumo', label: 'Resumo' },
  market: { anchor: 'mercado', label: 'Mercado' },
  customers: { anchor: 'clientes', label: 'Clientes' },
  competitors: { anchor: 'concorrentes', label: 'Concorrentes' },
  channel: { anchor: 'canal', label: 'Canal' },
  content: { anchor: 'conteudo', label: 'Conteúdo' },
  creators: { anchor: 'criadores', label: 'Criadores' },
  opportunities: { anchor: 'oportunidades', label: 'Oportunidades' },
}
