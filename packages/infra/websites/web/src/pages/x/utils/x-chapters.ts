import type { ResearchChapterLink } from '@/layout/utils/research/research-scope'

export type XChapterId =
  | 'overview'
  | 'mentions'
  | 'people'
  | 'posts'
  | 'category'
  | 'moments'
  | 'creators'
  | 'gaps'
  | 'companies'

export type XChapterLink = ResearchChapterLink & { question: string }

export const X_CHAPTERS: Record<XChapterId, XChapterLink> = {
  overview: { anchor: 'x-visao-geral', label: 'Visão geral', question: 'O que o X mostra sobre este mercado?' },
  mentions: {
    anchor: 'x-o-que-falam',
    label: 'O que falam',
    question: 'O que o público diz de cada empresa, e quem diz tem interesse?',
  },
  people: { anchor: 'x-pessoas', label: 'Pessoas', question: 'Quem fala por cada empresa, e rende mais que a conta oficial?' },
  posts: { anchor: 'x-o-que-publicam', label: 'O que publicam', question: 'O que as contas oficiais prometem, e o que rende?' },
  category: { anchor: 'x-categoria', label: 'Categoria', question: 'Como as pessoas falam do problema sem citar marca?' },
  moments: { anchor: 'x-momentos', label: 'Momentos', question: 'Que acontecimentos mexeram na conversa?' },
  creators: { anchor: 'x-criadores', label: 'Criadores', question: 'Quem faz vídeo sobre isso, e quanto é publicidade?' },
  gaps: { anchor: 'x-espaco-vazio', label: 'Espaço vazio', question: 'O que o mercado deixa sem dono?' },
  companies: { anchor: 'x-empresas', label: 'Empresas', question: 'O que foi lido de cada empresa, e o que faltou?' },
}
