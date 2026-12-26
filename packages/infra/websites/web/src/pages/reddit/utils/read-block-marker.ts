import type { TallySide } from '@/pages/reddit/utils/research-blocks'

const MARKER_PATTERN = /^<!--\s*bloco:\s*(\w+)\s*(?:\|\s*(\w+):\s*(\w+)\s*)?-->$/
const SIDES: TallySide[] = ['brasil', 'exterior', 'unico']

export type BlockMarker =
  | { kind: 'contagem'; side: TallySide }
  | { kind: 'ficha'; visibleColumns: number }
  | { kind: 'tabela' }
  | { kind: 'aviso' }

export function readBlockMarker(line: string): BlockMarker | null {
  const match = MARKER_PATTERN.exec(line)
  if (!match) return null

  const [, kind, key, value] = match
  const side = SIDES.find((candidate) => candidate === value)
  const visibleColumns = Number(value)

  if (kind === 'contagem' && key === 'lado' && side) return { kind, side }
  if (kind === 'ficha' && key === 'visiveis' && visibleColumns > 0) return { kind, visibleColumns }
  if ((kind === 'tabela' || kind === 'aviso') && !key) return { kind }

  return null
}
