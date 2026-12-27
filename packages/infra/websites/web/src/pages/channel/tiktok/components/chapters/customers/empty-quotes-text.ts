import type { TiktokRoundDetails } from '@/api/models/tiktok'
import { TiktokMarket } from '@/api/models/tiktok-round-data'
import { describeWebAbsence, NO_PAGE_OPENED } from '@/pages/channel/tiktok/utils/describe-web-absence'

export const EMPTY_QUOTES_TEXT: Record<TiktokMarket, string> = {
  [TiktokMarket.BRAZIL]: 'sem frase brasileira achada',
  [TiktokMarket.ABROAD]: 'não achado nas páginas abertas',
}

export function describeEmptyQuotes(round: Pick<TiktokRoundDetails, 'data'>, market: TiktokMarket): string {
  return describeWebAbsence(round) === NO_PAGE_OPENED ? NO_PAGE_OPENED : EMPTY_QUOTES_TEXT[market]
}
