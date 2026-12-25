export const END_OF_PAGE_ONE_MAX_POSITION = 10

export type PositionBand = 'fim da página 1' | 'página 2'

export function getPositionBand(position: number): PositionBand {
  return position <= END_OF_PAGE_ONE_MAX_POSITION ? 'fim da página 1' : 'página 2'
}
