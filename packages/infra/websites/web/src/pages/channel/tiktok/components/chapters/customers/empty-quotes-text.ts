import { TiktokMarket } from '@/api/models/tiktok-round-data'

export const EMPTY_QUOTES_TEXT: Record<TiktokMarket, string> = {
  [TiktokMarket.BRAZIL]: 'sem frase brasileira achada',
  [TiktokMarket.ABROAD]: 'não achado nas páginas abertas',
}
