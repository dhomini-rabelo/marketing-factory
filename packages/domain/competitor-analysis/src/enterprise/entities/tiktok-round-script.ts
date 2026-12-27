import type { TiktokRoundData } from '@domain/competitor-analysis/enterprise/entities/tiktok-round-data'

export type TiktokRoundScript = {
  queryTotal: number
  blocks: { block: string; first: number; last: number }[]
  maxAdsPerMarket: number
}

const FIRST_SCRIPT: TiktokRoundScript = {
  queryTotal: 33,
  blocks: [
    { block: 'TikTok One', first: 1, last: 16 },
    { block: 'Biblioteca Comercial', first: 17, last: 23 },
    { block: 'Creative Center', first: 24, last: 29 },
    { block: 'Creator Search Insights', first: 30, last: 33 },
  ],
  maxAdsPerMarket: 12,
}

const SECOND_SCRIPT: TiktokRoundScript = {
  queryTotal: 51,
  blocks: [
    { block: 'Perfis das marcas', first: 1, last: 6 },
    { block: 'Buscas de marca', first: 7, last: 18 },
    { block: 'Buscas da categoria', first: 19, last: 24 },
    { block: 'Vídeos por dentro', first: 25, last: 36 },
    { block: 'Perfis de criadores', first: 37, last: 44 },
    { block: 'Anúncios do Brasil e dos EUA', first: 45, last: 46 },
    { block: 'Temas buscados no Brasil', first: 47, last: 50 },
    { block: 'Anúncios da tl;dv', first: 51, last: 51 },
  ],
  maxAdsPerMarket: 6,
}

export function getTiktokRoundScript(
  data: Pick<TiktokRoundData, 'scriptVersion'>,
): TiktokRoundScript {
  return data.scriptVersion === 2 ? SECOND_SCRIPT : FIRST_SCRIPT
}
