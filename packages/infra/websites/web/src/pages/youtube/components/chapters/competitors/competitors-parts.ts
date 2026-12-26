import type { ChapterPartLink } from '@/layout/utils/research/research-scope'

export const COMPETITORS_PARTS = {
  positions: { id: 'concorrentes-posicao', label: 'Posição de cada um' },
  promises: { id: 'concorrentes-promessas', label: 'Mapa de promessas' },
  numbers: { id: 'concorrentes-numeros', label: 'Números no YouTube' },
  details: { id: 'concorrentes-detalhe', label: 'Cada concorrente em detalhe' },
  brazil: { id: 'concorrentes-brasil', label: 'No Brasil' },
  criticisms: { id: 'concorrentes-criticas', label: 'Críticas que se repetem' },
  comments: { id: 'concorrentes-comentarios', label: 'Comentários' },
  ownChannel: { id: 'concorrentes-canal', label: 'O que contam do próprio canal' },
  otherBrands: { id: 'concorrentes-outras', label: 'Marcas fora dos seis' },
} satisfies Record<string, ChapterPartLink>
