import { TiktokOpeningKind, type TiktokDescribedVideo } from '@/api/models/tiktok-round-data'
import { EVIDENCE_MARKET_LABELS } from '@/pages/channel/tiktok/utils/markets'
import { NOT_INFORMED } from '@/pages/channel/tiktok/utils/round-values'

export function VideoAccountCell({ video }: { video: TiktokDescribedVideo }) {
  const { account, brand, market, paid, evidence } = video

  return (
    <div className="grid gap-0.5 break-words">
      <p className="font-bold">{account ?? brand ?? `conta ${NOT_INFORMED}`}</p>
      {account && brand && <p className="text-ink-2">{brand}</p>}
      <p className="text-[11px] text-ink-3">{EVIDENCE_MARKET_LABELS[market]}</p>
      {paid && <p className="text-[11px] font-bold text-attention">publicidade paga</p>}
      {evidence.warnings.length > 0 && <p className="text-[11px] font-semibold text-attention">{evidence.warnings.join(' · ')}</p>}
    </div>
  )
}

export function VideoOpeningCell({ video }: { video: TiktokDescribedVideo }) {
  const { opening, openingKind, openingTranslation, scene } = video
  const isQuote = openingKind !== null && openingKind !== TiktokOpeningKind.SCENE_ONLY

  return (
    <div className="grid gap-0.5 leading-snug">
      {opening ? <p className="font-semibold">{isQuote ? `“${opening}”` : opening}</p> : <p className="text-ink-3">frase: {NOT_INFORMED}</p>}
      {openingTranslation && <p className="text-ink-2">Tradução: {openingTranslation}</p>}
      <p className="text-[11px] text-ink-3">
        {openingKind ?? `tipo de abertura ${NOT_INFORMED}`}
        {!opening && scene ? ` · cena: ${scene}` : ''}
      </p>
    </div>
  )
}
