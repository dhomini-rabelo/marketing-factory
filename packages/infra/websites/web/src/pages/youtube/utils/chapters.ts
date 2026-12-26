import type { ChapterId } from '@/api/models/youtube-research-chapters'
import type { ResearchChapterLink } from '@/layout/utils/research/research-scope'

export type ScreenChapterId = Exclude<ChapterId, 'market' | 'customers'>

export const CHAPTERS: Record<ScreenChapterId, ResearchChapterLink> = {
  summary: { anchor: 'resumo', label: 'Resumo' },
  competitors: { anchor: 'concorrentes', label: 'Concorrentes' },
  channel: { anchor: 'canal', label: 'Canal' },
  content: { anchor: 'conteudo', label: 'Conteúdo' },
  creators: { anchor: 'criadores', label: 'Criadores' },
  opportunities: { anchor: 'oportunidades', label: 'Oportunidades' },
}
