import type { ChapterPartLink } from '@/layout/utils/research/research-scope'

export const COMPETITORS_PARTS = {
  numbers: { id: 'concorrentes-numeros', label: 'Números no YouTube' },
  details: { id: 'concorrentes-detalhe', label: 'Cada concorrente em detalhe' },
  statements: { id: 'concorrentes-falas', label: 'O que dizem das marcas' },
  comments: { id: 'concorrentes-comentarios', label: 'Comentários' },
  ownChannel: { id: 'concorrentes-canal', label: 'O que contam do próprio canal' },
} satisfies Record<string, ChapterPartLink>
