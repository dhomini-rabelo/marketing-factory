import { TiktokAccountConfirmation } from '@/api/models/tiktok-round-data'
import { isUnconfirmedAccount } from '@/pages/channel/tiktok/components/chapters/competitors/utils/name-brand'
import type { BrandReading } from '@/pages/channel/tiktok/utils/brand-readings'
import { describeUnmeasured, UNCONFIRMED_ACCOUNT } from '@/pages/channel/tiktok/utils/describe-readings'

export function CompetitorsBrandUnmeasured({ brand }: { brand: BrandReading }) {
  const isAccountNotFound = brand.profile?.confirmation === TiktokAccountConfirmation.NOT_FOUND
  const searchedIn = brand.profile?.searchedIn ?? []

  return (
    <div className="grid gap-1 rounded-3 bg-card p-4 text-[13.5px] shadow-1">
      <p className="font-bold text-attention">{describeUnmeasured(brand)}</p>
      {isUnconfirmedAccount(brand) && <p className="font-bold text-ink-2">{UNCONFIRMED_ACCOUNT}</p>}
      {isAccountNotFound && (
        <p>
          A conta da {brand.brand} no TikTok não foi encontrada, então não há postagens para
          mostrar. Isso não quer dizer que a marca não poste.
        </p>
      )}
      {isAccountNotFound && searchedIn.length > 0 && (
        <p className="text-ink-3">Procurado em: {searchedIn.join(', ')}</p>
      )}
    </div>
  )
}
