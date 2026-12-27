import type { XPositioning } from '@/api/models/x-competitor'

export const X_POSITIONING_LINES: { field: keyof XPositioning; label: string }[] = [
  { field: 'promise', label: 'Promessa' },
  { field: 'audience', label: 'Público' },
  { field: 'proof', label: 'Prova' },
  { field: 'difference', label: 'Diferença' },
]
