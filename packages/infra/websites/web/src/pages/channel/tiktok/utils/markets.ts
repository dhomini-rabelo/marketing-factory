import { TiktokEvidenceMarket, TiktokMarket } from '@/api/models/tiktok-round-data'

export const MARKETS: TiktokMarket[] = [TiktokMarket.BRAZIL, TiktokMarket.ABROAD]

export const MARKET_LABELS: Record<TiktokMarket, string> = {
  [TiktokMarket.BRAZIL]: 'Brasil',
  [TiktokMarket.ABROAD]: 'Exterior',
}

export const EVIDENCE_MARKET_LABELS: Record<TiktokEvidenceMarket, string> = {
  [TiktokEvidenceMarket.BRAZIL]: MARKET_LABELS[TiktokMarket.BRAZIL],
  [TiktokEvidenceMarket.ABROAD]: MARKET_LABELS[TiktokMarket.ABROAD],
  [TiktokEvidenceMarket.UNSTATED]: 'país não informado',
}

export const MIN_SAMPLE_SIZE = 5
