import type { ChapterId } from '@/api/models/youtube-research-chapters'
import type { ResearchChapterLink } from '@/layout/utils/research/research-scope'

export const CHAPTERS: Record<ChapterId, ResearchChapterLink> = {
  summary: { anchor: 'resumo', label: 'Resumo' },
  market: { anchor: 'mercado', label: 'Mercado' },
  customers: { anchor: 'clientes', label: 'Clientes' },
  competitors: { anchor: 'concorrentes', label: 'Concorrentes' },
  channel: { anchor: 'canal', label: 'Canal' },
  content: { anchor: 'conteudo', label: 'Conteúdo' },
  creators: { anchor: 'criadores', label: 'Criadores' },
  opportunities: { anchor: 'oportunidades', label: 'Oportunidades' },
}
